/**
 * Stores users. Uses MongoDB when MONGO_URI is set, otherwise a local JSON file
 * (backend/data/users.json) so the app runs with zero setup on your computer.
 * On a host with a temporary disk (like Render free), set MONGO_URI so users are not lost.
 */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

let impl;

async function init() {
  if (process.env.MONGO_URI) {
    const mongoose = require("mongoose");
    await mongoose.connect(process.env.MONGO_URI);
    const User = mongoose.model(
      "User",
      new mongoose.Schema(
        {
          name: { type: String, required: true, trim: true },
          email: { type: String, required: true, unique: true, lowercase: true, trim: true },
          password: { type: String, required: true },
        },
        { timestamps: true }
      )
    );
    const clean = (u) => (u ? { id: String(u._id), name: u.name, email: u.email, password: u.password } : null);
    impl = {
      kind: "MongoDB",
      findByEmail: async (email) => clean(await User.findOne({ email })),
      findById: async (id) => {
        try {
          return clean(await User.findById(id));
        } catch {
          return null;
        }
      },
      create: async (data) => clean(await User.create(data)),
    };
  } else {
    const file = path.join(__dirname, "..", "data", "users.json");
    const read = () => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : []);
    const write = (users) => fs.writeFileSync(file, JSON.stringify(users, null, 2));
    impl = {
      kind: "local file (data/users.json)",
      findByEmail: async (email) => read().find((u) => u.email === email) || null,
      findById: async (id) => read().find((u) => u.id === id) || null,
      create: async (data) => {
        const users = read();
        const user = { id: crypto.randomUUID(), ...data };
        users.push(user);
        write(users);
        return user;
      },
    };
  }
  return impl.kind;
}

const store = {
  init,
  findByEmail: (e) => impl.findByEmail(e),
  findById: (i) => impl.findById(i),
  create: (d) => impl.create(d),
};

module.exports = store;
