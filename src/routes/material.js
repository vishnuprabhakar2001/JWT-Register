import { Router } from "express";
import { authenticateOrganisationActor } from "../middlewares/auth.middleware.js";
import { memoryUpload } from "../middlewares/multer.middleware.js";
import {
  uploadMaterial,
  getAllMaterials,
  downloadMaterial,
  viewMaterialFile,
  deleteMaterial,
} from "../controllers/material.js";

const router = Router();

const uploadMaterialMiddleware = (req, res, next) => {
  memoryUpload.single("material_file")(req, res, (err) => {
    if (err) return next(err);
    if (req.file) return next();
    memoryUpload.single("file")(req, res, next);
  });
};

router.route("/upload_material")
  .post(authenticateOrganisationActor, uploadMaterialMiddleware, uploadMaterial);

router.route("/get_all_materials")
  .get(authenticateOrganisationActor, getAllMaterials);

router.route("/download_material/:material_id")
  .get(authenticateOrganisationActor, downloadMaterial);

router.route("/file/:material_id")
  .get(authenticateOrganisationActor, viewMaterialFile);

router.route("/delete_material/:material_id")
  .delete(authenticateOrganisationActor, deleteMaterial);

export default router;
