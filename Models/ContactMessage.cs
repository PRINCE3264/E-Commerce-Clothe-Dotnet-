using System;
using System.ComponentModel.DataAnnotations;

namespace Pandit.Models
{
    public class ContactMessage : BaseEntity
    {
        [Required]
        [StringLength(100)]
        public string Name { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        [StringLength(100)]
        public string Email { get; set; } = string.Empty;

        [StringLength(20)]
        public string? Phone { get; set; }

        [Required]
        [StringLength(100)]
        public string Subject { get; set; } = string.Empty;

        [Required]
        [StringLength(5000)]
        public string Message { get; set; } = string.Empty;

        public string? PreferredMethod { get; set; }
        
        public bool SubscribeToNewsletter { get; set; }

        public bool IsRead { get; set; } = false;
        
        public string? AdminNotes { get; set; }
    }
}
