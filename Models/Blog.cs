using System.ComponentModel.DataAnnotations;

namespace Pandit.Models;

public class Blog : BaseEntity
{
    [Required]
    [StringLength(200)]
    public string Title { get; set; } = string.Empty;

    [Required]
    public string Description { get; set; } = string.Empty;

    [Required]
    public string Content { get; set; } = string.Empty;

    public string? ImageUrl { get; set; }

    [Required]
    [StringLength(50)]
    public string Category { get; set; } = string.Empty;

    [Required]
    [StringLength(100)]
    public string Author { get; set; } = "Admin";

    public ICollection<BlogReview> Reviews { get; set; } = new List<BlogReview>();
}
