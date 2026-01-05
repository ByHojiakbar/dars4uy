require("dotenv").config();
const http = require("node:http");
const fs = require("fs/promises");
const path = require("path");

const server = http.createServer(async (req, res) => {
  let pathname = req.url.toLowerCase();
  let method = req.method.toUpperCase();

  if (pathname === "/image" && method === "GET") {
    res.setHeader("Content-Type", "image/png");
    const image = await fs.readFile(
      path.join(
        process.cwd(),
        "public",
        "image",
        "Node Js HD Wallpaper Background Image.png"
      )
    );
    return res.end(image);
  } else if (pathname === "/html" && method === "GET") {
    res.setHeader("Content-Type", "text/html");
    res.end(`
      <!DOCTYPE html>
      <html lang="en">
      <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Document</title>
      </head>
      <body>
          <h1>Hello world</h1>
      </body>
      </html>
    `);
  } else if (pathname === "/users" && method === "GET") {
    const users = await fs.readFile(
      path.join(process.cwd(), "db", "users.json"),
      "utf-8"
    );
    res.setHeader("Content-Type", "application/json");
    return res.end(users);
  } else if (pathname.startsWith("/users/") && method === "DELETE") {
    const id = Number(pathname.split("/")[2]);

    let users = JSON.parse(
      await fs.readFile(path.join(process.cwd(), "db", "users.json"), "utf-8")
    );

    const filteredUsers = users.filter((user) => user.id !== id);

    if (filteredUsers.length === users.length) {
      res.statusCode = 404;
      return res.end(JSON.stringify({ message: "User not found" }));
    }

    await fs.writeFile(
      path.join(process.cwd(), "db", "users.json"),
      JSON.stringify(filteredUsers, null, 2)
    );

    res.setHeader("Content-Type", "application/json");
     res.end(
      JSON.stringify({ message: "User successfully deleted", status: 200 })
    );
  } else if (pathname === "/users/create" && method === "POST") {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk.toString();
    });

    req.on("end", async () => {
      let users = JSON.parse(
        await fs.readFile(path.join(process.cwd(), "db", "users.json"), "utf-8")
      );

      let newUser = JSON.parse(body);
      newUser.id = users.length ? users.at(-1).id + 1 : 1;

      users.push(newUser);

      await fs.writeFile(
        path.join(process.cwd(), "db", "users.json"),
        JSON.stringify(users, null, 4)
      );

      res.setHeader("Content-Type", "application/json");
      res.statusCode = 201;
      res.end(JSON.stringify({ message: "User created", user: newUser }));
    });
  } else if (pathname === "/update/" && method === "PATCH") {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk.toString();
    });

    req.on("end", async () => {
      let users = JSON.parse(
        await fs.readFile(path.join(process.cwd(), "db", "users.json"), "utf-8")
      );

      let data = JSON.parse(body);

      let userIndex = users.findIndex((c) => c.id == data.id);

      if (userIndex === -1) {
        res.statusCode = 404;
        return res.end(JSON.stringify({ message: "User not found" }));
      }


      if (data.age) {
        users[userIndex].age = data.age;
      }

      if (data.email) {
        users[userIndex].email = data.email;
      }

      await fs.writeFile(
        path.join(process.cwd(), "db", "users.json"),
        JSON.stringify(users, null, 4)
      );

      res.setHeader("Content-Type", "application/json");
      res.end(
        JSON.stringify({
          message: "User updated successfully",
          user: users[userIndex],
        })
      );
    });
  } else {
    res.end("Hello world!");
  }
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server is running on ${PORT}`));
