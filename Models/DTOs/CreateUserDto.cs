//using System.ComponentModel.DataAnnotations;

//namespace Pandit.Models.DTOs
//{

//    public class CreateUserDto
//    {
//        [Required]
//        [StringLength(50, MinimumLength = 3)]
//        public string UserName { get; set; }

//        [Required]
//        [EmailAddress]
//        public string Email { get; set; }

//        [Required]
//        [StringLength(100, MinimumLength = 6)]
//        [DataType(DataType.Password)]
//        public string Password { get; set; }

//        [Required]
//        [Compare("Password")]
//        [DataType(DataType.Password)]
//        public string ConfirmPassword { get; set; }

//        [Required]
//        [StringLength(50)]
//        public string FirstName { get; set; }

//        [Required]
//        [StringLength(50)]
//        public string LastName { get; set; }

//        [Phone]
//        public string PhoneNumber { get; set; }

//        public string Role { get; set; } = "User";
//        public bool IsActive { get; set; } = true;
//        public bool? EmailConfirmed { get; set; } = true;
//    }
//}
