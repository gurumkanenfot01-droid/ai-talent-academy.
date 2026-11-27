# Records a step-by-step trace of a program for the "Watch it run" player.
import sys, io, builtins, json, types

class _TooManySteps(Exception):
    pass

def _short(v, limit=60):
    try:
        if isinstance(v, str):
            r = repr(v)
        elif isinstance(v, (types.FunctionType, types.BuiltinFunctionType)):
            return f"function {v.__name__}()"
        elif isinstance(v, type):
            return f"class {v.__name__}"
        else:
            r = repr(v)
    except Exception:
        r = "<?>"
    return r if len(r) <= limit else r[: limit - 1] + "…"

def _kind(v):
    if isinstance(v, bool): return "bool"
    if isinstance(v, int): return "int"
    if isinstance(v, float): return "float"
    if isinstance(v, str): return "str"
    if isinstance(v, list): return "list"
    if isinstance(v, tuple): return "tuple"
    if isinstance(v, dict): return "dict"
    if isinstance(v, set): return "set"
    if v is None: return "none"
    if isinstance(v, types.FunctionType): return "function"
    if isinstance(v, type): return "class"
    return "object"

def _vars(d, skip):
    out = []
    for k, v in d.items():
        if k.startswith("__") or k in skip or isinstance(v, types.ModuleType):
            continue
        out.append([k, _short(v), _kind(v)])
    return out

def trace_program(src, stdin_lines, max_steps=300):
    buf = io.StringIO()
    real_stdout, real_input = sys.stdout, builtins.input
    lines = list(stdin_lines)

    def fake_input(prompt=""):
        buf.write(str(prompt))
        val = lines.pop(0) if lines else ""
        buf.write(val + "\n")          # show the typed answer like a terminal
        return val

    g = {"__name__": "__main__", "__builtins__": builtins}
    steps = []
    skip = set()

    def snapshot(frame, event, extra=None):
        frames = []
        f = frame
        chain = []
        while f is not None and f.f_code.co_filename == "<program>":
            chain.append(f)
            f = f.f_back
        for fr in reversed(chain):
            if fr.f_code.co_name == "<module>":
                frames.append(["Main program", _vars(fr.f_globals, skip)])
            else:
                frames.append([fr.f_code.co_name + "()", _vars(fr.f_locals, skip)])
        steps.append({"line": frame.f_lineno, "event": event, "frames": frames,
                      "out": len(buf.getvalue()), "extra": extra})
        if len(steps) >= max_steps:
            raise _TooManySteps()

    def local(frame, event, arg):
        if event == "line":
            snapshot(frame, "line")
        elif event == "return":
            snapshot(frame, "return", _short(arg))
        elif event == "exception":
            snapshot(frame, "exception", f"{arg[0].__name__}: {arg[1]}")
        return local

    def glob(frame, event, arg):
        if frame.f_code.co_filename == "<program>":
            return local(frame, event, arg) if event != "call" else local
        return None

    error = None
    sys.stdout = buf
    builtins.input = fake_input
    try:
        code = compile(src, "<program>", "exec")
        sys.settrace(glob)
        exec(code, g)
    except _TooManySteps:
        error = f"Stopped after {max_steps} steps (the full run is longer)."
    except SyntaxError as e:
        error = f"SyntaxError on line {e.lineno}: {e.msg}"
    except Exception as e:
        error = f"{type(e).__name__}: {e}"
    finally:
        sys.settrace(None)
        sys.stdout = real_stdout
        builtins.input = real_input
    return json.dumps({"steps": steps, "output": buf.getvalue(), "error": error})
