import { Router, type IRouter } from "express";
import healthRouter from "./health";
import productsRouter from "./products";
import tryonRouter from "./tryon";
import measurementsRouter from "./measurements";
import walletRouter from "./wallet";
import listingsRouter from "./listings";
import cartRouter from "./cart";
import dashboardRouter from "./dashboard";
import investmentsRouter from "./investments";
import loyaltyRouter from "./loyalty";
import referralsRouter from "./referrals";

const router: IRouter = Router();

router.use(healthRouter);
router.use(productsRouter);
router.use(tryonRouter);
router.use(measurementsRouter);
router.use(walletRouter);
router.use(listingsRouter);
router.use(cartRouter);
router.use(dashboardRouter);
router.use(investmentsRouter);
router.use(loyaltyRouter);
router.use(referralsRouter);

export default router;
