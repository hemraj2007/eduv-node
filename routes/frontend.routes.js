
const express = require("express");
// const router = express();
const router = express.Router();

const { registerUser, loginUser, deleteuser, getuserById, updateuserstatus, getalluser, updateuser, uploadUserDocuments } = require("../controllers/user.controllers");
const faqController = require('../controllers/faq.controllers');
const staticPageController = require('../controllers/staticPage.controllers');
const studentDocumentController = require('../controllers/studentDocument.controllers');
const { fileUpload, bannerUpload, sliderUpload, documentUpload, multiUpload, handleMulterError } = require("../middlewares/fileUpload");
const { pagination } = require("../middlewares/pagination");
const {
  addStudent,
  getAllStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
  updateStudentStatus,
  loginStudent,
  getStudentsByCourseId
} = require("../controllers/student.controllers");
const {
  addCourse,
  getAllCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
  updateCourseStatus
} = require("../controllers/course.controllers");
const {
  assignCourse,
  getAllAssignments,
  updatePayment,
  getAssignmentsByStudentId,
  getAssignmentByStudentAndCourse
} = require("../controllers/courseAssignment.controllers");
const {
  addEnquiry,
  getAllEnquiries,
  getEnquiryById,
  updateEnquiry,
  deleteEnquiry,
  updateEnquiryStatus,
  getEnquiryStats
} = require("../controllers/enquiry.controllers");
const {
  createMembershipPlan,
  getAllMembershipPlans,
  getMembershipPlanById,
  updateMembershipPlan,
  deleteMembershipPlan,
  getMembershipPlansByPackageId
} = require("../controllers/membershipPlan.controllers");
const {
  createPackage,
  getAllPackages,
  getPackageById,
  updatePackage,
  deletePackage
} = require("../controllers/package.controllers");
const {
  createSubscription,
  getAllSubscriptions,
  getSubscriptionById,
  getSubscriptionsByMembershipId,
  getSubscriptionsByStudentId,
  getSubscriptionsByPackageId,
  updateSubscription,
  deleteSubscription
} = require("../controllers/subscription.controllers");
const {
  createVideo,
  getAllVideos,
  getVideoById,
  getVideosByPackageId,
  updateVideo,
  deleteVideo
} = require("../controllers/video.controllers");

const {
  createBanner,
  getAllBanners,
  getBannerById,
  updateBanner,
  deleteBanner
} = require("../controllers/banner.controller");

const {
  getAllSliders,
  getSliderById,
  createSlider,
  updateSlider,
  updateSliderStatus,
  deleteSlider,
  getActiveSliders
} = require("../controllers/slider.controllers");

const {
  addAttendances,
  getAllAttendances,
  getAttendanceById,
  updateAttendance,
  deleteAttendance,
  getAssignedCoursesByStudent
} = require("../controllers/attendance.controllers"); // Added: Import attendance controllers

const {
  subscribeNewsletter,
  unsubscribeNewsletter,
  getAllNewsletterSubscriptions,
  getNewsletterSubscriptionById,
  updateNewsletterStatus,
  deleteNewsletterSubscription,
  getNewsletterStats
} = require("../controllers/newsletter.controllers");

router.post("/register", registerUser);
// router.post("/login", loginUser);
router.post("/user/register", multiUpload.fields([{ name: 'image', maxCount: 1 }, { name: 'documents', maxCount: 10 }]), registerUser);
router.post("/user/login", loginUser);

router.delete("/user/delete/:id", deleteuser);
router.put("/user/status/:id", updateuserstatus);
router.get("/user/getall", pagination, getalluser);
router.put("/user/edit/:id", multiUpload.fields([{ name: 'image', maxCount: 1 }, { name: 'documents', maxCount: 10 }]), updateuser);
router.get("/user/:id", getuserById);
// Document uploads are now handled in the register and edit routes

// Student routes
router.post("/student/add", fileUpload.single('profilePicture'), addStudent);
router.post("/student/login", loginStudent);
router.get("/student/all", pagination, getAllStudents);
router.get("/student/course/:courseId", getStudentsByCourseId);
router.get("/student/:id", getStudentById);
router.put("/student/update/:id", fileUpload.single('profilePicture'), updateStudent);

// Course Assignment routes
router.post("/course-assignment/assign", assignCourse);
router.get("/course-assignment/all", getAllAssignments);
router.get("/course-assignment/student/:id", getAssignmentsByStudentId);
router.get("/course-assignment/student/:studentId/course/:courseId", getAssignmentByStudentAndCourse);
router.put("/course-assignment/payment/:id", updatePayment);
router.delete("/student/delete/:id", deleteStudent);
router.put("/student/status/:id", updateStudentStatus);

// Course routes
router.post("/course/add", fileUpload.single('courseImage'), addCourse); // Updated: Added file upload middleware
router.get("/course/all", pagination, getAllCourses);
router.get("/course/:id", getCourseById);
router.put("/course/update/:id", fileUpload.single('courseImage'), updateCourse); // Updated: Added file upload middleware
router.delete("/course/delete/:id", deleteCourse);
router.put("/course/status/:id", updateCourseStatus);

// Enquiry routes
router.post("/enquiry/add", addEnquiry);
router.get("/enquiry/all", pagination, getAllEnquiries);
router.get("/enquiry/stats", getEnquiryStats);
router.get("/enquiry/:id", getEnquiryById);
router.put("/enquiry/update/:id", updateEnquiry);
router.delete("/enquiry/delete/:id", deleteEnquiry);
router.put("/enquiry/status/:id", updateEnquiryStatus);

// Membership Plan routes
router.post("/membership-plan/create", createMembershipPlan);
router.get("/membership-plan/all", pagination, getAllMembershipPlans);
router.get("/membership-plan/package/:packageId", getMembershipPlansByPackageId);
router.get("/membership-plan/:id", getMembershipPlanById);
router.put("/membership-plan/update/:id", updateMembershipPlan);
router.delete("/membership-plan/delete/:id", deleteMembershipPlan);

// Package routes
router.post("/package/create", createPackage);
router.get("/package/all", pagination, getAllPackages);
router.get("/package/:id", getPackageById);
router.put("/package/update/:id", updatePackage);
router.delete("/package/delete/:id", deletePackage);

// Subscription routes
router.post("/subscription/create", createSubscription);
router.get("/subscription/all", pagination, getAllSubscriptions);
router.get("/subscription/:id", getSubscriptionById);
router.get("/subscription/membership/:membershipId", getSubscriptionsByMembershipId);
router.get("/subscription/student/:studentId", getSubscriptionsByStudentId);
router.get("/subscription/package/:packageId", getSubscriptionsByPackageId);
router.put("/subscription/update/:id", updateSubscription);
router.delete("/subscription/delete/:id", deleteSubscription);

// Video routes
router.post("/video/create", createVideo);
router.get("/video/all", pagination, getAllVideos);
router.get("/video/:id", getVideoById);
router.get("/video/package/:packageId", getVideosByPackageId);
router.put("/video/update/:id", updateVideo);
router.delete("/video/delete/:id", deleteVideo);



// Attendance routes (Added)
router.post("/attendance/add", addAttendances); // Bulk add multiple attendances
router.get("/attendance/all", pagination, getAllAttendances);
router.get("/attendance/:id", getAttendanceById);
router.put("/attendance/update/:id", updateAttendance); // Update attendance by ID
router.delete("/attendance/delete/:id", deleteAttendance); // Delete attendance by ID
router.get("/attendance/student/:studentId/courses", getAssignedCoursesByStudent); // Get courses assigned to student

// Banner routes
router.post("/banner/create", bannerUpload.single('image'), createBanner);
router.get("/banner/all", pagination, getAllBanners);
router.get("/banner/:id", getBannerById);
router.put("/banner/update/:id", bannerUpload.single('image'), updateBanner);
router.delete("/banner/delete/:id", deleteBanner);

// Slider routes
router.post("/slider/create", sliderUpload.single('image'), createSlider);
router.get("/slider/all", pagination, getAllSliders);
router.get("/slider/active", getActiveSliders);
router.get("/slider/:id", getSliderById);
router.put("/slider/update/:id", sliderUpload.single('image'), updateSlider);
router.patch("/slider/status/:id", updateSliderStatus);
router.delete("/slider/delete/:id", deleteSlider);

// Newsletter routes
router.post("/newsletter/subscribe", subscribeNewsletter);
router.post("/newsletter/unsubscribe", unsubscribeNewsletter);
router.get("/newsletter/all", pagination, getAllNewsletterSubscriptions);
router.get("/newsletter/getall", pagination, getAllNewsletterSubscriptions); // Alias for frontend compatibility
router.get("/newsletter/stats", getNewsletterStats);
router.get("/newsletter/count", getNewsletterStats); // Alias for frontend compatibility
router.get("/newsletter/:id", getNewsletterSubscriptionById);
router.put("/newsletter/status/:id", updateNewsletterStatus);
router.delete("/newsletter/:id", deleteNewsletterSubscription);

// FAQ Routes
router.post('/faq', faqController.addFAQ);
router.get('/faq', pagination, faqController.getAllFAQs);
router.get('/faq/:id', faqController.getFAQById);
router.put('/faq/:id', faqController.updateFAQ);
router.delete('/faq/:id', faqController.deleteFAQ);

// Static Page Routes
router.post('/static-page/add', staticPageController.addStaticPage);
router.get('/static-page', pagination, staticPageController.getAllStaticPages);
router.get('/static-page/:slug', staticPageController.getStaticPageBySlug);
router.put('/static-page/:id', staticPageController.updateStaticPage);
router.delete('/static-page/:id', staticPageController.deleteStaticPage);

// Student Document Routes
router.post('/student-document/add', fileUpload.array('documents', 10), studentDocumentController.uploadDocuments);
router.get('/student-document/getall', studentDocumentController.getAllDocuments);
router.get('/student-document/get-by-id/:studentId', studentDocumentController.getDocumentsByStudentId);
// Add additional route patterns that the frontend is trying to use
router.get('/student-document/by-student/:studentId', studentDocumentController.getDocumentsByStudentId);
router.get('/student-document/student/:studentId', studentDocumentController.getDocumentsByStudentId);
router.get('/student-document', (req, res) => {
  // If student_id is provided in query params, use getDocumentsByStudentId
  if (req.query.student_id) {
    return studentDocumentController.getDocumentsByStudentId(req, res);
  }
  // Otherwise use getAllDocuments
  return studentDocumentController.getAllDocuments(req, res);
});
router.delete('/student-document/:documentId', studentDocumentController.deleteDocument);

// Error handling middleware for multer
router.use(handleMulterError);

module.exports = router;