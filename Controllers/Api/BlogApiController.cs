using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Pandit.Data;
using Pandit.Models.DTOs;

namespace Pandit.Controllers.Api;

[Route("api/blogs")]
[ApiController]
public class BlogApiController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public BlogApiController(ApplicationDbContext _context)
    {
        this._context = _context;
    }

    [HttpGet]
    public async Task<IActionResult> GetActiveBlogs([FromQuery] string? category)
    {
        var query = _context.Blogs.Where(b => b.IsActive);

        if (!string.IsNullOrEmpty(category))
        {
            query = query.Where(b => b.Category == category);
        }

        var blogs = await query
            .OrderByDescending(b => b.CreatedAt)
            .Select(b => new BlogDTO
            {
                Id = b.Id,
                Title = b.Title,
                Description = b.Description,
                Content = b.Content,
                ImageUrl = b.ImageUrl,
                Category = b.Category,
                Author = b.Author,
                CreatedAt = b.CreatedAt,
                IsActive = b.IsActive
            })
            .ToListAsync();

        return Ok(new { data = blogs });
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetBlogDetails(int id)
    {
        var b = await _context.Blogs.FirstOrDefaultAsync(x => x.Id == id && x.IsActive);
        if (b == null) return NotFound();

        var dto = new BlogDTO
        {
            Id = b.Id,
            Title = b.Title,
            Description = b.Description,
            Content = b.Content,
            ImageUrl = b.ImageUrl,
            Category = b.Category,
            Author = b.Author,
            CreatedAt = b.CreatedAt,
            IsActive = b.IsActive
        };

        return Ok(new { data = dto });
    }

    [HttpGet("{id}/reviews")]
    public async Task<IActionResult> GetBlogReviews(int id)
    {
        var reviews = await _context.BlogReviews
            .Where(r => r.BlogId == id && r.IsApproved)
            .OrderByDescending(r => r.CreatedAt)
            .Select(r => new BlogReviewDTO
            {
                Id = r.Id,
                BlogId = r.BlogId,
                UserName = r.UserName,
                UserEmail = r.UserEmail,
                Comment = r.Comment,
                Rating = r.Rating,
                CreatedAt = r.CreatedAt
            })
            .ToListAsync();

        return Ok(new { data = reviews });
    }

    [HttpPost("reviews")]
    public async Task<IActionResult> PostBlogReview([FromBody] BlogReviewCreateDTO dto)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);

        var blog = await _context.Blogs.FindAsync(dto.BlogId);
        if (blog == null) return NotFound("Blog not found");

        var review = new Pandit.Models.BlogReview
        {
            BlogId = dto.BlogId,
            UserName = dto.UserName,
            UserEmail = dto.UserEmail,
            Comment = dto.Comment,
            Rating = dto.Rating,
            CreatedAt = DateTime.Now,
            IsApproved = true // Auto-approve
        };

        _context.BlogReviews.Add(review);
        await _context.SaveChangesAsync();

        return Ok(new { success = true, message = "Review posted successfully" });
    }
}
