using Microsoft.AspNetCore.Mvc;
using Pandit.Models.DTOs;
using Pandit.Services.Interfaces;
using System.Threading.Tasks;

namespace Pandit.Controllers
{
    public class ContactController : Controller
    {
        private readonly IContactService _contactService;

        public ContactController(IContactService contactService)
        {
            _contactService = contactService;
        }

        public IActionResult Index()
        {
            return View();
        }

        [HttpPost]
        public async Task<IActionResult> Submit([FromBody] ContactMessageDto contactDto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var result = await _contactService.SubmitMessageAsync(contactDto);

            if (result)
            {
                return Ok(new { message = "Message sent successfully!" });
            }

            return StatusCode(500, "An error occurred while sending the message.");
        }
    }
}
