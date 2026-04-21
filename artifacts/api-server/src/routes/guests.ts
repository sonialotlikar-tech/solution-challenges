import { Router, type IRouter } from "express";
import { CreateGuestBody, GetGuestParams } from "@workspace/api-zod";
import { store } from "../lib/store";

const router: IRouter = Router();

router.get("/guests", (_req, res) => {
  res.json(store.guests);
});

router.post("/guests", (req, res) => {
  const body = CreateGuestBody.parse(req.body);
  const guest = store.createGuest(body);
  res.json(guest);
});

router.get("/guests/:id", (req, res) => {
  const { id } = GetGuestParams.parse(req.params);
  const guest = store.guests.find((g) => g.id === id);
  if (!guest) {
    res.status(404).json({ error: "Guest not found" });
    return;
  }
  res.json(guest);
});

export default router;
