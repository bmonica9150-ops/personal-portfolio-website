// Models are mocked, so these tests run without a MongoDB instance.
process.env.JWT_SECRET = "test-secret";

jest.mock("../models/User", () => ({ findOne: jest.fn() }));
jest.mock("../models/Project", () => ({
  find: jest.fn(),
  findById: jest.fn(),
  create: jest.fn(),
  findByIdAndUpdate: jest.fn(),
  findByIdAndDelete: jest.fn(),
}));
jest.mock("../models/Message", () => ({
  find: jest.fn(),
  create: jest.fn(),
  findByIdAndDelete: jest.fn(),
}));

const request = require("supertest");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const app = require("../app");
const User = require("../models/User");
const Project = require("../models/Project");
const Message = require("../models/Message");

const adminToken = () => jwt.sign({ id: "abc123", role: "admin" }, process.env.JWT_SECRET);

beforeEach(() => jest.clearAllMocks());

describe("health and unknown routes", () => {
  test("GET /api/health returns ok", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });

  test("unknown route returns 404 JSON", async () => {
    const res = await request(app).get("/api/nope");
    expect(res.status).toBe(404);
    expect(res.body.error).toBeDefined();
  });
});

describe("POST /api/auth/login", () => {
  test("400 when fields are missing", async () => {
    const res = await request(app).post("/api/auth/login").send({ email: "a@b.com" });
    expect(res.status).toBe(400);
  });

  test("401 for unknown user", async () => {
    User.findOne.mockResolvedValue(null);
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "a@b.com", password: "whatever123" });
    expect(res.status).toBe(401);
  });

  test("401 for wrong password", async () => {
    User.findOne.mockResolvedValue({
      _id: "abc123",
      email: "a@b.com",
      role: "admin",
      passwordHash: await bcrypt.hash("right-password", 4),
    });
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "a@b.com", password: "wrong-password" });
    expect(res.status).toBe(401);
  });

  test("200 with a valid JWT for correct credentials", async () => {
    User.findOne.mockResolvedValue({
      _id: "abc123",
      email: "a@b.com",
      role: "admin",
      passwordHash: await bcrypt.hash("right-password", 4),
    });
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "A@B.com", password: "right-password" });
    expect(res.status).toBe(200);
    const decoded = jwt.verify(res.body.token, process.env.JWT_SECRET);
    expect(decoded.role).toBe("admin");
    expect(res.body.user.email).toBe("a@b.com");
  });
});

describe("projects", () => {
  test("GET /api/projects is public", async () => {
    const sort = jest.fn().mockResolvedValue([{ title: "One" }]);
    Project.find.mockReturnValue({ sort });
    const res = await request(app).get("/api/projects");
    expect(res.status).toBe(200);
    expect(res.body).toEqual([{ title: "One" }]);
  });

  test("POST /api/projects without a token is rejected", async () => {
    const res = await request(app).post("/api/projects").send({ title: "x", description: "y" });
    expect(res.status).toBe(401);
    expect(Project.create).not.toHaveBeenCalled();
  });

  test("POST /api/projects with a bad token is rejected", async () => {
    const res = await request(app)
      .post("/api/projects")
      .set("Authorization", "Bearer not-a-real-token")
      .send({ title: "x", description: "y" });
    expect(res.status).toBe(401);
  });

  test("POST /api/projects with admin token creates and ignores unknown fields", async () => {
    Project.create.mockImplementation(async (data) => ({ _id: "p1", ...data }));
    const res = await request(app)
      .post("/api/projects")
      .set("Authorization", `Bearer ${adminToken()}`)
      .send({ title: "New", description: "Desc", techStack: ["React"], isAdmin: true });
    expect(res.status).toBe(201);
    const passed = Project.create.mock.calls[0][0];
    expect(passed.title).toBe("New");
    expect(passed).not.toHaveProperty("isAdmin");
  });

  test("GET /api/projects/:id returns 404 when missing", async () => {
    Project.findById.mockResolvedValue(null);
    const res = await request(app).get("/api/projects/507f1f77bcf86cd799439011");
    expect(res.status).toBe(404);
  });

  test("DELETE /api/projects/:id requires auth", async () => {
    const res = await request(app).delete("/api/projects/507f1f77bcf86cd799439011");
    expect(res.status).toBe(401);
  });
});

describe("contact", () => {
  const valid = { name: "Visitor", email: "v@example.com", message: "Hello there" };

  test.each([
    ["missing name", { ...valid, name: "" }],
    ["invalid email", { ...valid, email: "not-an-email" }],
    ["missing message", { ...valid, message: "  " }],
    ["message too long", { ...valid, message: "x".repeat(2001) }],
  ])("400 for %s", async (_label, body) => {
    const res = await request(app).post("/api/contact").send(body);
    expect(res.status).toBe(400);
    expect(Message.create).not.toHaveBeenCalled();
  });

  test("201 and saves a valid message", async () => {
    Message.create.mockResolvedValue({ _id: "m1" });
    const res = await request(app).post("/api/contact").send(valid);
    expect(res.status).toBe(201);
    expect(Message.create).toHaveBeenCalledWith(valid);
  });

  test("GET /api/contact needs admin token", async () => {
    const denied = await request(app).get("/api/contact");
    expect(denied.status).toBe(401);

    const sort = jest.fn().mockResolvedValue([{ name: "Visitor" }]);
    Message.find.mockReturnValue({ sort });
    const ok = await request(app).get("/api/contact").set("Authorization", `Bearer ${adminToken()}`);
    expect(ok.status).toBe(200);
    expect(ok.body).toHaveLength(1);
  });
});
