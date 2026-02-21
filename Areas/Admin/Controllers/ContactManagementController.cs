using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Pandit.Services.Interfaces;
using System.Threading.Tasks;

namespace Pandit.Areas.Admin.Controllers
{
    [Area("Admin")]
    [Authorize(Roles = "Admin", AuthenticationSchemes = "Identity.Application")]
    public class ContactManagementController : Controller
    {
        private readonly IContactService _contactService;

        public ContactManagementController(IContactService contactService)
        {
            _contactService = contactService;
        }

        public async Task<IActionResult> Index()
        {
            var messages = await _contactService.GetAllMessagesAsync();
            return View(messages);
        }

        public async Task<IActionResult> Details(int id)
        {
            var message = await _contactService.GetMessageByIdAsync(id);
            if (message == null) return NotFound();

            if (!message.IsRead)
            {
                await _contactService.MarkAsReadAsync(id);
            }

            return View(message);
        }

        [HttpPost]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _contactService.DeleteMessageAsync(id);
            if (result) return Ok();
            return BadRequest();
        }

        [HttpPost]
        public async Task<IActionResult> MarkAsRead(int id)
        {
            var result = await _contactService.MarkAsReadAsync(id);
            if (result) return Ok(new { success = true });
            return BadRequest();
        }
    }
}
