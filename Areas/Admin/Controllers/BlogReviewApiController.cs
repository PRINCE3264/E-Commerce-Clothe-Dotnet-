using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Pandit.Data;
using Pandit.Models.DTOs;

namespace Pandit.Areas.Admin.Controllers;

[Area("Admin")]
[Route("api/admin/blog-reviews")]
[ApiController]
[Authorize(Roles = "Admin", AuthenticationSchemes = "Identity.Application," + JwtBearerDefaults.AuthenticationScheme)]
public class BlogReviewApiController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public BlogReviewApiController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> GetReviews()
    {
        var reviews = await _context.BlogReviews
            .Include(r => r.Blog)
            .OrderByDescending(r => r.CreatedAt)
            .Select(r => new {
                r.Id,
                r.BlogId,
                BlogTitle = r.Blog != null ? r.Blog.Title : "Deleted Blog",
                r.UserName,
                r.UserEmail,
                r.Comment,
                r.Rating,
                r.CreatedAt,
                r.IsApproved
            })
            .ToListAsync();

        return Ok(new { data = reviews });
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteReview(int id)
    {
        var review = await _context.BlogReviews.FindAsync(id);
        if (review == null) return NotFound();

        _context.BlogReviews.Remove(review);
        await _context.SaveChangesAsync();

        return Ok(new { success = true, message = "Review deleted" });
    }

    [HttpPut("{id}/approve")]
    public async Task<IActionResult> ApproveReview(int id)
    {
        var review = await _context.BlogReviews.FindAsync(id);
        if (review == null) return NotFound();

        review.IsApproved = true;
        await _context.SaveChangesAsync();

        return Ok(new { success = true, message = "Review approved" });
    }

    [HttpPut("{id}/toggle-approval")]
    public async Task<IActionResult> ToggleApproval(int id)
    {
        var review = await _context.BlogReviews.FindAsync(id);
        if (review == null) return NotFound();

        review.IsApproved = !review.IsApproved;
        await _context.SaveChangesAsync();

        return Ok(new { success = true, message = review.IsApproved ? "Review Approved" : "Review Unapproved", isApproved = review.IsApproved });
    }
}
