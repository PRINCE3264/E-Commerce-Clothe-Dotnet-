using System.ComponentModel.DataAnnotations;

namespace Pandit.Models;

public class BlogReview : BaseEntity
{
    [Required]
    public int BlogId { get; set; }
    
    public Blog? Blog { get; set; }

    [Required]
    [StringLength(100)]
    public string UserName { get; set; } = string.Empty;

    [Required]
    [EmailAddress]
    public string UserEmail { get; set; } = string.Empty;

    [Required]
    [StringLength(1000)]
    public string Comment { get; set; } = string.Empty;

    [Range(1, 5)]
    public int Rating { get; set; } = 5;

    public bool IsApproved { get; set; } = true; // Auto-approve for now
}
