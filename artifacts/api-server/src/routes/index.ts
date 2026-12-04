import { Router, type IRouter } from "express";
import healthRouter from "./health";
import publicAssetsRouter from "./publicAssets";

const router: IRouter = Router();

router.use(healthRouter);
router.use(publicAssetsRouter);

export default router;
