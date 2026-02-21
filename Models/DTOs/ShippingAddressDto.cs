using System.ComponentModel.DataAnnotations;

namespace Pandit.Models.DTOs
{

    public class ShippingAddressDto
    {
        public string? PostalCode { get; set; }

        //internal string? Country;

        public string FullName { get; set; }
        public string Phone { get; set; }
        public string City { get; set; }
        public string State { get; set; }
        public string Pincode { get; set; }
       
        public string Country { get; set; } = "India";
        public string AddressLine { get; set; }
  
        public int ShippingAddressId { get; set; }
    }
}
