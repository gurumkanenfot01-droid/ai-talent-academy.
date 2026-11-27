import { py, p, h, list, tip, warn, code, sql, sqlTask, test, choice, label, codeTask } from "../helpers.js";

// A small school database used by every example and task in this module.
const SCHOOL = `CREATE TABLE students (id INT PRIMARY KEY, name VARCHAR(50), city VARCHAR(50), age INT);
INSERT INTO students VALUES (1,'Ada','Lagos',21),(2,'Bola','Abuja',24),(3,'Chidi','Lagos',19),(4,'Dayo','Ibadan',22),(5,'Efe','Abuja',26),(6,'Femi','Kano',23);
CREATE TABLE courses (id INT PRIMARY KEY, title VARCHAR(50), fee INT);
INSERT INTO courses VALUES (1,'Python',50000),(2,'SQL',30000),(3,'AI Basics',70000);
CREATE TABLE enrollments (id INT PRIMARY KEY, student_id INT REFERENCES students(id), course_id INT REFERENCES courses(id), score INT);
INSERT INTO enrollments VALUES (1,1,1,88),(2,1,2,92),(3,2,1,75),(4,3,3,64),(5,4,2,81),(6,5,1,95),(7,5,3,70)`;

export default {
  id: "py-sql",
  syllabus: 19,
  title: "Database Management and SQL",
  color: "indigo",
  icon: "BarChart3",
  blurb: "Python programmers often need to store and retrieve information from databases.",
  skills: [
    {
      id: "py-db-concepts",
      title: "Databases, DBMS and Relational Design",
      summary: "What a database and a DBMS are, relational databases, an introduction to SQL, tables, rows and columns, primary keys and foreign keys.",
      roles: ["Software developer", "Data analyst"],
      minutes: 20,
      blocks: [
        h("What is a database?"),
        p("A **database** is an organised collection of data stored so it can be easily searched, updated and managed. Bank accounts, school records, online shops and social media all run on databases."),
        h("What is a DBMS?"),
        p("A **Database Management System (DBMS)** is the software that stores the data and lets you work with it safely, many users at once, with backups and security. Examples: **SQLite** (built into Python), **MySQL**, **PostgreSQL**, **Microsoft SQL Server**, **Oracle**. Non-relational (NoSQL) examples include MongoDB and Firebase."),
        h("Relational databases"),
        p("A **relational database** stores data in **tables** that are linked (related) to each other through shared values. It avoids repeating the same information in many places."),
        h("Tables, rows and columns"),
        list("A **table** holds one kind of thing: students, courses, orders", "A **column** (field) is one property: name, city, age, each with a data type", "A **row** (record) is one item: one student"),
        h("Introduction to SQL"),
        p("**SQL** (Structured Query Language, said *“sequel”* or *S-Q-L*) is the standard language for talking to relational databases. It reads almost like English. Try it: this module's school database has three tables. Click a table name to see it, then run the query."),
        sql("SELECT * FROM students", SCHOOL),
        h("Primary keys"),
        p("A **primary key** is a column whose value is **unique** for every row and never empty, like a student ID number. It identifies each row exactly. Here `students.id` is the primary key, so the database refuses a duplicate:"),
        { ...sql("INSERT INTO students VALUES (1, 'Copy', 'Lagos', 30)", SCHOOL), expectError: true },
        h("Foreign keys"),
        p("A **foreign key** is a column that points to the primary key of **another** table, which creates the relationship. In `enrollments`, `student_id` points to `students.id` and `course_id` points to `courses.id`."),
        sql("SELECT * FROM enrollments", SCHOOL),
        tip("Think of keys like this: the primary key is *my* ID; a foreign key is *someone else's* ID that I keep to show we're connected."),
      ],
      tasks: [
        label("Match each term.", ["Table", "Row", "Column", "Primary key", "Foreign key"], [
          ["All the students", "Table"],
          ["One student's record", "Row"],
          ["The 'city' field", "Column"],
          ["students.id: unique for every student", "Primary key"],
          ["enrollments.student_id: points to students.id", "Foreign key"],
        ]),
        choice("Which is a DBMS?", ["Python", "PostgreSQL", "HTML", "Excel formula"], 1),
        sqlTask({
          q: "Show every column and every row of the **courses** table.",
          setup: SCHOOL,
          starter: "SELECT ",
          solution: "SELECT * FROM courses",
          hint: "SELECT * FROM table_name. The * means all columns.",
        }),
      ],
    },
    {
      id: "py-sql-crud",
      title: "SELECT, INSERT, UPDATE, DELETE, WHERE and ORDER BY",
      summary: "Read, add, change and remove data; filter rows with WHERE; sort with ORDER BY.",
      roles: ["Software developer", "Data analyst"],
      minutes: 25,
      blocks: [
        h("SELECT statements"),
        p("`SELECT` reads data. List the columns you want, or `*` for all."),
        sql("SELECT name, city FROM students", SCHOOL),
        h("WHERE conditions"),
        p("`WHERE` keeps only rows that match a condition. Use `=`, `<>` (not equal), `>`, `<`, `>=`, `<=`, and combine with `AND`, `OR`, `NOT`. `IN`, `BETWEEN` and `LIKE` are handy too."),
        sql("SELECT name, age FROM students WHERE city = 'Lagos' AND age > 20", SCHOOL),
        sql("SELECT name, city FROM students WHERE city IN ('Abuja', 'Kano') OR name LIKE 'D%'", SCHOOL),
        h("ORDER BY"),
        p("Sort results with `ORDER BY column` (`ASC` ascending is the default, `DESC` descending). Add `LIMIT` to take only the first rows."),
        sql("SELECT name, age FROM students ORDER BY age DESC LIMIT 3", SCHOOL),
        h("INSERT statements"),
        p("`INSERT` adds new rows. Here we insert, then select to see the result:"),
        sql("INSERT INTO students (id, name, city, age) VALUES (7, 'Grace', 'Enugu', 20);\nSELECT * FROM students", SCHOOL),
        h("UPDATE statements"),
        sql("UPDATE students SET city = 'Port Harcourt' WHERE name = 'Bola';\nSELECT * FROM students WHERE name = 'Bola'", SCHOOL),
        warn("Always use `WHERE` with `UPDATE` and `DELETE`. Without it, **every row** in the table is changed or deleted."),
        h("DELETE statements"),
        sql("DELETE FROM students WHERE age < 20;\nSELECT * FROM students", SCHOOL),
        tip("These are the four **CRUD** operations: **C**reate (INSERT), **R**ead (SELECT), **U**pdate (UPDATE), **D**elete (DELETE). Almost every app is built on them."),
      ],
      tasks: [
        sqlTask({
          q: "Show the **name** and **age** of students from **Abuja**.",
          setup: SCHOOL,
          starter: "SELECT ",
          solution: "SELECT name, age FROM students WHERE city = 'Abuja'",
          hint: "SELECT name, age FROM students WHERE city = 'Abuja'",
        }),
        sqlTask({
          q: "Show the **title** and **fee** of all courses, most expensive first.",
          setup: SCHOOL,
          starter: "SELECT ",
          solution: "SELECT title, fee FROM courses ORDER BY fee DESC",
          ordered: true,
          hint: "Use ORDER BY fee DESC",
        }),
        sqlTask({
          q: "**Insert** a new course: id 4, title 'Web Development', fee 60000. (Checked by looking at the courses table afterwards.)",
          setup: SCHOOL,
          starter: "INSERT INTO courses ",
          solution: "INSERT INTO courses VALUES (4, 'Web Development', 60000)",
          verify: "SELECT * FROM courses",
          hint: "INSERT INTO courses VALUES (4, 'Web Development', 60000)",
        }),
        sqlTask({
          q: "The SQL course fee has gone up. **Update** its fee to 35000.",
          setup: SCHOOL,
          starter: "UPDATE courses ",
          solution: "UPDATE courses SET fee = 35000 WHERE title = 'SQL'",
          verify: "SELECT * FROM courses",
          hint: "UPDATE courses SET fee = 35000 WHERE title = 'SQL'",
        }),
        sqlTask({
          q: "**Delete** every enrollment with a score below 70.",
          setup: SCHOOL,
          starter: "DELETE ",
          solution: "DELETE FROM enrollments WHERE score < 70",
          verify: "SELECT * FROM enrollments",
          hint: "DELETE FROM enrollments WHERE score < 70",
        }),
      ],
    },
    {
      id: "py-sql-advanced",
      title: "GROUP BY, Aggregates, JOINs, Subqueries and Normalisation",
      summary: "Aggregate functions, GROUP BY and HAVING, JOIN operations, subqueries, database relationships and normalisation.",
      roles: ["Software developer", "Data analyst"],
      minutes: 30,
      blocks: [
        h("Aggregate functions"),
        p("Aggregate functions calculate one value from many rows: `COUNT()`, `SUM()`, `AVG()`, `MIN()`, `MAX()`."),
        sql("SELECT COUNT(*) AS students, AVG(age) AS average_age, MIN(age) AS youngest, MAX(age) AS oldest FROM students", SCHOOL),
        h("GROUP BY"),
        p("`GROUP BY` splits rows into groups and calculates an aggregate for each. `HAVING` filters groups (WHERE filters rows before grouping)."),
        sql("SELECT city, COUNT(*) AS num_students, AVG(age) AS avg_age FROM students GROUP BY city", SCHOOL),
        sql("SELECT course_id, AVG(score) AS avg_score FROM enrollments GROUP BY course_id HAVING AVG(score) > 75", SCHOOL),
        h("JOIN operations"),
        p("A **JOIN** combines rows from two tables using a related column (usually a foreign key → primary key)."),
        list("`INNER JOIN` (or just `JOIN`): only rows that match in both tables", "`LEFT JOIN`: all rows from the left table, plus matches from the right (or NULL)", "Give tables short aliases: `students s`, `courses c`"),
        sql("SELECT s.name, c.title, e.score\nFROM enrollments e\nJOIN students s ON e.student_id = s.id\nJOIN courses c ON e.course_id = c.id\nORDER BY e.score DESC", SCHOOL),
        sql("SELECT s.name, e.score\nFROM students s\nLEFT JOIN enrollments e ON e.student_id = s.id", SCHOOL),
        p("Notice Femi appears with no score: he isn't enrolled in anything. A LEFT JOIN keeps him; an INNER JOIN would drop him."),
        h("Subqueries"),
        p("A **subquery** is a query inside another query:"),
        sql("SELECT name, age FROM students WHERE age > (SELECT AVG(age) FROM students)", SCHOOL),
        sql("SELECT name FROM students WHERE id IN (SELECT student_id FROM enrollments WHERE score >= 90)", SCHOOL),
        h("Database relationships"),
        list("**One-to-one**: one person, one passport", "**One-to-many**: one customer, many orders (foreign key on the *many* side)", "**Many-to-many**: students ↔ courses. Needs a **junction table** (our `enrollments`) holding both foreign keys"),
        h("Database normalisation"),
        p("**Normalisation** organises tables to avoid repeated data and update mistakes."),
        list("**1NF**: each cell holds one value (no lists like 'Python, SQL' in one cell); each row is unique", "**2NF**: every column depends on the whole primary key", "**3NF**: columns depend only on the key, not on other columns (store the course fee once in `courses`, not on every enrollment)"),
        tip("If you find yourself typing the same information into many rows, it probably belongs in its own table, linked with a foreign key."),
      ],
      tasks: [
        sqlTask({
          q: "Show each **city** and the **number of students** in it (name the count column `num_students`).",
          setup: SCHOOL,
          starter: "SELECT ",
          solution: "SELECT city, COUNT(*) AS num_students FROM students GROUP BY city",
          hint: "SELECT city, COUNT(*) AS num_students FROM students GROUP BY city",
        }),
        sqlTask({
          q: "Using a JOIN, show each student's **name** with the **title** of every course they're enrolled in.",
          setup: SCHOOL,
          starter: "SELECT s.name, c.title\nFROM enrollments e\n",
          solution: "SELECT s.name, c.title FROM enrollments e JOIN students s ON e.student_id = s.id JOIN courses c ON e.course_id = c.id",
          hint: "JOIN students s ON e.student_id = s.id JOIN courses c ON e.course_id = c.id",
        }),
        sqlTask({
          q: "Using a subquery, show the **title** of courses that cost **more than the average fee**.",
          setup: SCHOOL,
          starter: "SELECT title FROM courses WHERE ",
          solution: "SELECT title FROM courses WHERE fee > (SELECT AVG(fee) FROM courses)",
          hint: "WHERE fee > (SELECT AVG(fee) FROM courses)",
        }),
        label("Which relationship is it?", ["One-to-one", "One-to-many", "Many-to-many"], [
          ["A citizen and their national ID number", "One-to-one"],
          ["A customer and their orders", "One-to-many"],
          ["Students and courses", "Many-to-many"],
        ]),
        choice("An orders table stores the customer's full address on every order. What does normalisation suggest?", ["Keep it, it's faster", "Move customer details to a customers table and store only customer_id in orders", "Delete the addresses", "Put all orders in one cell"], 1),
      ],
    },
    {
      id: "py-sql-python",
      title: "Connecting Python to Databases",
      summary: "Use Python's sqlite3 module to create a database, run queries safely with parameters, and fetch results.",
      roles: ["Software developer", "Data analyst"],
      minutes: 20,
      blocks: [
        p("Python includes **sqlite3**, a complete database stored in one file. The same steps work for MySQL and PostgreSQL with their libraries (`mysql-connector-python`, `psycopg`)."),
        list("1. **Connect** to the database: `sqlite3.connect(\"school.db\")`", "2. Get a **cursor** to run SQL", "3. **Execute** SQL", "4. **Commit** changes (INSERT/UPDATE/DELETE)", "5. **Fetch** results (`fetchall()`, `fetchone()`)", "6. **Close** the connection"),
        code(py`
import sqlite3

conn = sqlite3.connect(":memory:")      # use "school.db" to save to a file
cur = conn.cursor()
cur.execute("CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT, score INTEGER)")

students = [("Ada", 88), ("Bola", 92), ("Chidi", 64)]
cur.executemany("INSERT INTO students (name, score) VALUES (?, ?)", students)
conn.commit()

cur.execute("SELECT name, score FROM students WHERE score > ? ORDER BY score DESC", (70,))
for name, score in cur.fetchall():
    print(name, score)

conn.close()
`, { online: true }),
        warn("Never build SQL by joining strings with user input, e.g. `\"... WHERE name = '\" + name + \"'\"`. That allows **SQL injection** attacks. Always use `?` placeholders and pass values separately, as above."),
        tip("For data analysis, `pandas.read_sql(\"SELECT …\", conn)` loads query results straight into a table (Module 24)."),
      ],
      tasks: [
        rank_like(),
        choice("Which line is safe from SQL injection?", ["cur.execute(\"SELECT * FROM users WHERE name = '\" + name + \"'\")", "cur.execute(\"SELECT * FROM users WHERE name = ?\", (name,))", "cur.execute(f\"SELECT * FROM users WHERE name = '{name}'\")", "All of them"], 1, "Placeholders keep user input as data, never as SQL code."),
        choice("After running an INSERT with sqlite3, what must you do to save the change?", ["Nothing", "conn.commit()", "cur.fetchall()", "print()"], 1),
      ],
    },
  ],
};

function rank_like() {
  return label("Put each sqlite3 step with its code.", ["Connect", "Execute", "Commit", "Fetch", "Close"], [
    ['conn = sqlite3.connect("school.db")', "Connect"],
    ['cur.execute("SELECT * FROM students")', "Execute"],
    ["conn.commit()", "Commit"],
    ["rows = cur.fetchall()", "Fetch"],
    ["conn.close()", "Close"],
  ]);
}
