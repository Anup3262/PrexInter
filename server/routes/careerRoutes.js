const router = require("express").Router();
const protect = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");
const career = require("../controllers/careerController");

router.use(protect);
router.post("/analyze", upload.single("resume"), career.analyze);
router.post("/question", career.question);
router.post("/evaluate", career.evaluate);
router.post("/jobs", career.jobs);
module.exports = router;
