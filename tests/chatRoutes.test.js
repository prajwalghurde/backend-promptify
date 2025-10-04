import request from "supertest";
import mongoose from "mongoose";
import app from "../server.js"; // we'll export the app below
import Thread from "../models/Thread.js";
import { jest } from '@jest/globals';

const BASE_URL = "/api";
const TEST_THREAD_ID = `jest-thread-${Date.now()}`;

// Ensure OpenAI API key is set (you can use a dummy for testing)
process.env.OPENAI_API_KEY = process.env.OPENAI_API_KEY || "sk-test";
process.env.MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/sigma-test-db";

beforeAll(() => {
  jest.setTimeout(15000);
});

beforeAll(async () => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(process.env.MONGODB_URI);
  }
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});

describe("SigmaGPT Chat API", () => {
  test("POST /api/chat should create a new thread and return a reply", async () => {
    const res = await request(app)
      .post(`${BASE_URL}/chat`)
      .send({
        threadId: TEST_THREAD_ID,
        message: "Hello, this is a test from Jest!"
      });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("reply");
  });

  test("GET /api/thread should return all threads", async () => {
    const res = await request(app).get(`${BASE_URL}/thread`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  test("GET /api/thread/:threadId should return chat messages", async () => {
    const res = await request(app).get(`${BASE_URL}/thread/${TEST_THREAD_ID}`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  test("DELETE /api/thread/:threadId should delete the thread", async () => {
    const res = await request(app).delete(`${BASE_URL}/thread/${TEST_THREAD_ID}`);
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("success");
  });
});
