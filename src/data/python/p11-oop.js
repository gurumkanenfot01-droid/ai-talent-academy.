import { py, p, h, list, tip, warn, code, test, choice, label, codeTask } from "../helpers.js";

export default {
  id: "py-oop",
  syllabus: 15,
  title: "Object-Oriented Programming",
  color: "violet",
  icon: "Tags",
  blurb: "Model real-world things with classes and objects: attributes, methods, inheritance, encapsulation and polymorphism.",
  skills: [
    {
      id: "py-classes",
      title: "Classes, Objects, Attributes and Methods",
      summary: "What OOP is, classes and objects, __init__, self, instance and class attributes, methods and __str__.",
      roles: ["Every programmer", "Software developer"],
      minutes: 25,
      blocks: [
        h("What is object-oriented programming?"),
        p("**Object-oriented programming (OOP)** organises code around **objects**: things that have **data** (attributes) and **behaviour** (methods). A **class** is the blueprint; an **object** (or *instance*) is one thing built from it."),
        list("Class `Car` → objects: *my red Toyota*, *your blue Honda*", "Attributes: colour, brand, speed", "Methods: start(), brake(), accelerate()"),
        h("Creating a class and objects"),
        code(py`
class Student:
    def __init__(self, name, course):
        self.name = name          # attributes
        self.course = course
        self.scores = []

    def add_score(self, score):   # methods
        self.scores.append(score)

    def average(self):
        return sum(self.scores) / len(self.scores) if self.scores else 0

ada = Student("Ada", "Python")
ada.add_score(80)
ada.add_score(92)
print(ada.name, ada.course, ada.average())
`),
        list("`__init__` is the **constructor**: it runs automatically when an object is created", "`self` means *this particular object*. Every method takes it as the first parameter", "Access attributes and methods with a dot: `ada.name`, `ada.average()`"),
        h("Class attributes vs instance attributes"),
        code(py`
class BankAccount:
    bank_name = "Python Bank"          # class attribute: shared by all accounts

    def __init__(self, owner, balance=0):
        self.owner = owner             # instance attribute: one per object
        self.balance = balance

a = BankAccount("Ada", 5000)
b = BankAccount("Bola")
print(a.bank_name, b.bank_name, a.balance, b.balance)
`),
        h("Readable objects with __str__"),
        code(py`
class Product:
    def __init__(self, name, price):
        self.name = name
        self.price = price

    def __str__(self):
        return f"{self.name} (N{self.price:,})"

print(Product("Laptop", 350000))
`),
      ],
      tasks: [
        label("Class, object, attribute or method?", ["Class", "Object", "Attribute", "Method"], [
          ["Car (the blueprint)", "Class"],
          ["my_car = Car(\"red\")", "Object"],
          ["my_car.colour", "Attribute"],
          ["my_car.start()", "Method"],
        ]),
        codeTask({
          q: "Create a `Rectangle` class with `width` and `height`, and methods `area()` and `perimeter()`.",
          starter: py`
class Rectangle:
    pass
`,
          hint: "def __init__(self, width, height): self.width = width … def area(self): return self.width * self.height",
          solution: py`
class Rectangle:
    def __init__(self, width, height):
        self.width = width
        self.height = height

    def area(self):
        return self.width * self.height

    def perimeter(self):
        return 2 * (self.width + self.height)
`,
          tests: [test("Area", py`assert Rectangle(3, 4).area() == 12`), test("Perimeter", py`assert Rectangle(3, 4).perimeter() == 14`)],
        }),
        codeTask({
          q: "Create a `BankAccount` class with `owner` and `balance` (default 0), `deposit(amount)`, and `withdraw(amount)` that raises `ValueError` if there isn't enough money.",
          starter: py`
class BankAccount:
    pass
`,
          hint: "In withdraw: if amount > self.balance: raise ValueError(\"Insufficient funds\")",
          solution: py`
class BankAccount:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance

    def deposit(self, amount):
        self.balance += amount

    def withdraw(self, amount):
        if amount > self.balance:
            raise ValueError("Insufficient funds")
        self.balance -= amount
`,
          tests: [
            test("Deposit and withdraw", py`a = BankAccount("Ada"); a.deposit(1000); a.withdraw(300); assert a.balance == 700, a.balance`),
            test("Overdraw raises", py`
a = BankAccount("Ada", 100)
try:
    a.withdraw(500); assert False, "Expected ValueError"
except ValueError:
    pass
`),
          ],
        }),
      ],
    },
    {
      id: "py-oop-pillars",
      title: "Inheritance, Encapsulation, Polymorphism and Abstraction",
      summary: "The four pillars of OOP, super(), private attributes and properties, method overriding, and dataclasses.",
      roles: ["Software developer"],
      minutes: 25,
      blocks: [
        h("Inheritance"),
        p("A **child class** inherits attributes and methods from a **parent class** and can add or change behaviour. `super()` calls the parent's version."),
        code(py`
class Employee:
    def __init__(self, name, salary):
        self.name = name
        self.salary = salary

    def describe(self):
        return f"{self.name} earns {self.salary:,}"

class Manager(Employee):
    def __init__(self, name, salary, team_size):
        super().__init__(name, salary)
        self.team_size = team_size

    def describe(self):                       # overriding
        return super().describe() + f" and manages {self.team_size} people"

print(Employee("Ada", 400000).describe())
print(Manager("Bola", 900000, 6).describe())
`),
        h("Encapsulation"),
        p("**Encapsulation** keeps an object's data safe by controlling how it's changed. By convention, a name starting with `_` is internal. A **property** lets you add checks while keeping simple `obj.value` syntax."),
        code(py`
class Thermostat:
    def __init__(self):
        self._temperature = 20

    @property
    def temperature(self):
        return self._temperature

    @temperature.setter
    def temperature(self, value):
        if not 10 <= value <= 30:
            raise ValueError("Temperature must be 10–30")
        self._temperature = value

t = Thermostat()
t.temperature = 25
print(t.temperature)
`),
        h("Polymorphism"),
        p("**Polymorphism** means different classes can be used the same way: the same method name does the right thing for each object."),
        code(py`
class Cash:
    def pay(self, amount): return f"Paid {amount} in cash"

class Card:
    def pay(self, amount): return f"Charged {amount} to card"

class Transfer:
    def pay(self, amount): return f"Transferred {amount}"

for method in [Cash(), Card(), Transfer()]:
    print(method.pay(5000))
`),
        h("Abstraction"),
        p("**Abstraction** hides complex details behind a simple interface. An abstract base class says *what* methods a child must have, without saying *how*."),
        code(py`
from abc import ABC, abstractmethod

class Shape(ABC):
    @abstractmethod
    def area(self): ...

class Circle(Shape):
    def __init__(self, r): self.r = r
    def area(self): return round(3.14159 * self.r ** 2, 2)

print(Circle(2).area())
`),
        h("Dataclasses"),
        p("For classes that mainly hold data, `@dataclass` writes `__init__` and `__repr__` for you:"),
        code(py`
from dataclasses import dataclass

@dataclass
class Book:
    title: str
    author: str
    pages: int = 0

print(Book("Things Fall Apart", "Chinua Achebe", 209))
`),
      ],
      tasks: [
        label("Which OOP pillar is described?", ["Inheritance", "Encapsulation", "Polymorphism", "Abstraction"], [
          ["A Manager class reuses everything from Employee", "Inheritance"],
          ["A balance can only be changed through deposit() and withdraw()", "Encapsulation"],
          ["Cash, Card and Transfer all have a pay() method used the same way", "Polymorphism"],
          ["A Shape base class says every shape must have area(), but not how", "Abstraction"],
        ]),
        codeTask({
          q: "Create a parent class `Animal` with `name` and a method `speak()` returning `\"...\"`. Create child classes `Dog` and `Cat` whose `speak()` returns `\"<name> says Woof\"` and `\"<name> says Meow\"`.",
          starter: py`
class Animal:
    pass
`,
          hint: "class Dog(Animal): def speak(self): return f\"{self.name} says Woof\"",
          solution: py`
class Animal:
    def __init__(self, name):
        self.name = name

    def speak(self):
        return "..."

class Dog(Animal):
    def speak(self):
        return f"{self.name} says Woof"

class Cat(Animal):
    def speak(self):
        return f"{self.name} says Meow"
`,
          tests: [
            test("Dog", py`assert Dog("Rex").speak() == "Rex says Woof"`),
            test("Cat", py`assert Cat("Tom").speak() == "Tom says Meow"`),
            test("Inherits from Animal", py`assert issubclass(Dog, Animal) and issubclass(Cat, Animal)`),
          ],
        }),
      ],
    },
  ],
};
