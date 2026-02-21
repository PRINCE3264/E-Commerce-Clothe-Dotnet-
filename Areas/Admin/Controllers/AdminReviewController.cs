
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Pandit.Services.Interfaces;

namespace Pandit.Controllers.Api;

[ApiController]
[Route("api/admin/reviews")]
[Authorize(Roles = "Admin")]
public class AdminReviewController : ControllerBase
{
    private readonly IProductReviewService _reviewService;

    public AdminReviewController(IProductReviewService reviewService)
    {
        _reviewService = reviewService;
    }

    // ✅ Get all pending reviews
    // GET: /api/admin/reviews/pending
    //[HttpGet("pending")]
    //public async Task<IActionResult> GetPendingReviews()
    //{
    //    var reviews =  _reviewService.GetPendingReviewsAsync();
    //    return Ok(reviews);
    //}
    [HttpGet("pending")]
    public async Task<IActionResult> GetPendingReviews()
    {
        var reviews = await _reviewService.GetPendingReviewsAsync(); // ✅ await FIRST
        return Ok(reviews);                                          // ✅ return data
    }


    // ✅ Approve review
    // PUT: /api/admin/reviews/approve/{reviewId}
    [HttpPut("approve/{reviewId}")]
    public async Task<IActionResult> ApproveReview(int reviewId)
    {
        await _reviewService.ApproveReviewAsync(reviewId);
        return Ok(new
        {
            success = true,
            message = "Review approved successfully"
        });
    }

    // ✅ Reject review
    // DELETE: /api/admin/reviews/reject/{reviewId}
    [HttpDelete("reject/{reviewId}")]
    public async Task<IActionResult> RejectReview(int reviewId)
    {
        await _reviewService.RejectReviewAsync(reviewId);
        return Ok(new
        {
            success = true,
            message = "Review rejected and deleted"
        });
    }
}
