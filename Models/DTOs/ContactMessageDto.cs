using System.ComponentModel.DataAnnotations;

namespace Pandit.Models.DTOs
{
    public class ContactMessageDto
    {
        [Required(ErrorMessage = "Full Name is required")]
        public string Name { get; set; }

        [Required(ErrorMessage = "Email Address is required")]
        [EmailAddress(ErrorMessage = "Invalid Email Address")]
        public string Email { get; set; }

        public string Phone { get; set; }

        [Required(ErrorMessage = "Subject is required")]
        public string Subject { get; set; }

        [Required(ErrorMessage = "Message is required")]
        [StringLength(5000, ErrorMessage = "Message cannot exceed 5000 characters")]
        public string Message { get; set; }

        public string PreferredMethod { get; set; }
        
        public bool SubscribeToNewsletter { get; set; }
    }
}
