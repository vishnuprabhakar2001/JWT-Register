import { Router } from "express";
import { authenticateOrganisationActor } from "../middlewares/auth.middleware.js";
import { memoryUpload } from "../middlewares/multer.middleware.js";
import {
  addReel,
  getAllReels,
  updateReelCaption,
  deleteReel,
} from "../controllers/reel.js";

const router = Router();

const uploadReelMiddleware = (req, res, next) => {
  memoryUpload.single("video_file")(req, res, (err) => {
    if (err) return next(err);
    if (req.file) return next();
    memoryUpload.single("video")(req, res, next);
  });
};

router.route("/add_reels")
  .post(authenticateOrganisationActor, uploadReelMiddleware, addReel);

router.route("/get_all_reels")
  .get(authenticateOrganisationActor, getAllReels);

router.route("/update_reel_caption/:reel_id")
  .put(authenticateOrganisationActor, updateReelCaption);

router.route("/delete_reel/:reel_id")
  .delete(authenticateOrganisationActor, deleteReel);

export default router;
