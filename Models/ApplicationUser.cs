
using Microsoft.AspNetCore.Identity;
using System.Collections.Generic;

namespace Pandit.Models
{
    public class ApplicationUser : IdentityUser
    {
        internal object LastName;

        //internal string FirstName;
        //internal bool IsActive;
        //internal string LastName;
        //internal string Username;

        public string FullName { get; set; }

        // Address (nullable)


        // Auth-related only
        

        // Navigation
        public UserProfile Profile { get; set; }


        //public int? CartId { get; set; }
        //public Cart Cart { get; set; }
        public string? AddressLine { get; set; }
        public string? City { get; set; }
        public string? State { get; set; }
        public string? PostalCode { get; set; }
        public string? Country { get; set; }
        public bool IsActive { get; set; } = true;
        public ICollection<Order> Orders { get; set; } = new List<Order>();
      // ✅ REQUIRED
        internal object GetFullName()
        {
            throw new NotImplementedException();
        }
    }
}


