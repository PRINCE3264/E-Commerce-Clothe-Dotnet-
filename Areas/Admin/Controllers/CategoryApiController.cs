using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Pandit.Models;
using Pandit.Repository.Interfaces;

namespace Pandit.Controllers.Api
{
    [ApiController]
    [Route("api/categories")] // Consistent API Route
    [Authorize(Roles = "Admin")]
    public class CategoryApiController : ControllerBase
    {
        private readonly ICategoryRepository _categoryRepo;

        public CategoryApiController(ICategoryRepository categoryRepo)
        {
            _categoryRepo = categoryRepo;
        }

        // ================= GET ALL CATEGORIES =================
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var categories = await _categoryRepo.GetAllAsync();

            var result = categories.Select(c => new
            {
                c.Id,
                c.Name,
                c.Description,
                ParentCategoryId = c.ParentCategoryId,
                ParentCategoryName = c.ParentCategory != null ? c.ParentCategory.Name : "None",
                c.IsActive,
                ProductCount = c.Products?.Count ?? 0,
                Slug = c.Slug
            }).OrderBy(c => c.Name);

            return Ok(result);
        }

        // ================= GET CATEGORY BY ID =================
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var category = await _categoryRepo.GetByIdAsync(id);
            if (category == null) return NotFound(new { error = "Category not found" });

            return Ok(new
            {
                category.Id,
                category.Name,
                category.Description,
                category.ParentCategoryId,
                category.IsActive
            });
        }

        // ================= CREATE CATEGORY =================
        [HttpPost]
        public async Task<IActionResult> Create(CategoryDto model)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            var category = new Category
            {
                Name = model.Name,
                Description = model.Description,
                ParentCategoryId = model.ParentCategoryId,
                IsActive = model.IsActive,
                Slug = model.Name.ToLower().Replace(" ", "-") // Basic slug generation
            };

            await _categoryRepo.AddAsync(category);
            await _categoryRepo.SaveAsync();

            return Ok(new { message = "Category created successfully", id = category.Id });
        }

        // ================= UPDATE CATEGORY =================
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, CategoryDto model)
        {
            if (id == 0) return BadRequest("Invalid ID");

            var category = await _categoryRepo.GetByIdAsync(id);
            if (category == null) return NotFound(new { error = "Category not found" });

            category.Name = model.Name;
            category.Description = model.Description;
            category.ParentCategoryId = model.ParentCategoryId;
            category.IsActive = model.IsActive;
            if (string.IsNullOrEmpty(category.Slug))
            {
                category.Slug = model.Name.ToLower().Replace(" ", "-");
            }

            await _categoryRepo.UpdateAsync(category);
            await _categoryRepo.SaveAsync();

            return Ok(new { message = "Category updated successfully" });
        }

        // ================= DELETE CATEGORY =================
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var category = await _categoryRepo.GetByIdAsync(id);
            if (category == null) return NotFound(new { error = "Category not found" });

            // Optional: Check for existing products before delete
            if (category.Products != null && category.Products.Any())
            {
                return BadRequest(new { error = "Cannot delete category with associated products." });
            }

            await _categoryRepo.DeleteAsync(category);
            await _categoryRepo.SaveAsync();

            return Ok(new { message = "Category deleted successfully" });
        }
    }

    public class CategoryDto
    {
        public string Name { get; set; }
        public string? Description { get; set; }
        public int? ParentCategoryId { get; set; }
        public bool IsActive { get; set; }
    }
}
