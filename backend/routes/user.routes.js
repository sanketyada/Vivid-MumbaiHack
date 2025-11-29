import { Router } from "express";
import { registerUser } from "../controller/user.controller.js";
import { Grok } from "../controller/runGroq.controller.js";

const router = Router();

router.post("/register", registerUser);
router.post("/fact-check", Grok);
// router.post("/News", );

export default router;
