

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using Pandit.Models.DTOs;
using Pandit.Services.Interfaces;

namespace Pandit.Controllers.Api;

[ApiController]
[Route("api/product-reviews")]
public class ProductReviewsController : ControllerBase
{
    private readonly IProductReviewService _reviewService;

    public ProductReviewsController(IProductReviewService reviewService)
    {
        _reviewService = reviewService;
    }

    // 🔓 PUBLIC (User + Admin): View ALL reviews
    [HttpGet("{productId}")]
    public async Task<IActionResult> GetReviews(int productId)
    {
        var reviews = await _reviewService.GetReviewsAsync(productId);
        return Ok(reviews);
    }

    // 🔐 USER: Add review
    [Authorize]
    [HttpPost]
    public async Task<IActionResult> AddReview(AddReviewDto dto)
    {
        string userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        await _reviewService.AddReviewAsync(userId, dto);

        return Ok(new { success = true, message = "Review submitted" });
    }

    // 🔐 ADMIN: Approve review
    [Authorize(Roles = "Admin")]
    [HttpPut("approve/{reviewId}")]
    public async Task<IActionResult> ApproveReview(int reviewId)
    {
        await _reviewService.ApproveReviewAsync(reviewId);
        return Ok(new { success = true });
    }

    // 🔐 ADMIN: Reject review
    [Authorize(Roles = "Admin")]
    [HttpDelete("reject/{reviewId}")]
    public async Task<IActionResult> RejectReview(int reviewId)
    {
        await _reviewService.RejectReviewAsync(reviewId);
        return Ok(new { success = true });
    }
}

