using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Pandit.Data;
using Pandit.Models;
using Pandit.Models.DTOs;
using Microsoft.AspNetCore.Authentication.JwtBearer; // Added this using directive

namespace Pandit.Areas.Admin.Controllers;

[Area("Admin")]
[Route("api/admin/blogs")]
[ApiController]
[Authorize(Roles = "Admin", AuthenticationSchemes = "Identity.Application," + JwtBearerDefaults.AuthenticationScheme)]
public class BlogApiController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public BlogApiController(ApplicationDbContext _context)
    {
        this._context = _context;
    }

    [HttpGet]
    public async Task<IActionResult> GetBlogs()
    {
        var blogs = await _context.Blogs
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
    public async Task<IActionResult> GetBlog(int id)
    {
        var b = await _context.Blogs.FindAsync(id);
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

    [HttpPost]
    public async Task<IActionResult> CreateBlog([FromBody] BlogCreateUpdateDTO dto)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);

        var blog = new Blog
        {
            Title = dto.Title,
            Description = dto.Description,
            Content = dto.Content,
            ImageUrl = dto.ImageUrl,
            Category = dto.Category,
            Author = dto.Author,
            IsActive = dto.IsActive,
            CreatedAt = DateTime.Now
        };

        _context.Blogs.Add(blog);
        await _context.SaveChangesAsync();

        return Ok(new { success = true, message = "Blog created successfully", id = blog.Id });
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateBlog(int id, [FromBody] BlogCreateUpdateDTO dto)
    {
        var blog = await _context.Blogs.FindAsync(id);
        if (blog == null) return NotFound();

        blog.Title = dto.Title;
        blog.Description = dto.Description;
        blog.Content = dto.Content;
        blog.ImageUrl = dto.ImageUrl;
        blog.Category = dto.Category;
        blog.Author = dto.Author;
        blog.IsActive = dto.IsActive;
        blog.UpdatedAt = DateTime.Now;

        await _context.SaveChangesAsync();
        return Ok(new { success = true, message = "Blog updated successfully" });
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteBlog(int id)
    {
        var blog = await _context.Blogs.FindAsync(id);
        if (blog == null) return NotFound();

        _context.Blogs.Remove(blog);
        await _context.SaveChangesAsync();
        return Ok(new { success = true, message = "Blog deleted successfully" });
    }
}
