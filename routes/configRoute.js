import { Router } from "express";

const router = Router();

router.get('/config', (req, res)=> {
    res.json(process.env)
})


export default router;