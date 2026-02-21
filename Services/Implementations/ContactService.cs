using Microsoft.EntityFrameworkCore;
using Pandit.Data;
using Pandit.Models;
using Pandit.Models.DTOs;
using Pandit.Repository.Interfaces;
using Pandit.Services.Interfaces;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Pandit.Services.Implementations
{
    public class ContactService : IContactService
    {
        private readonly IContactRepository _contactRepository;

        public ContactService(IContactRepository contactRepository)
        {
            _contactRepository = contactRepository;
        }

        public async Task<bool> SubmitMessageAsync(ContactMessageDto dto)
        {
            var message = new ContactMessage
            {
                Name = dto.Name,
                Email = dto.Email,
                Phone = dto.Phone,
                Subject = dto.Subject,
                Message = dto.Message,
                PreferredMethod = dto.PreferredMethod,
                SubscribeToNewsletter = dto.SubscribeToNewsletter,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            await _contactRepository.AddMessageAsync(message);
            return true;
        }

        public async Task<IEnumerable<ContactMessage>> GetAllMessagesAsync()
        {
            return await _contactRepository.GetAllMessagesAsync();
        }

        public async Task<ContactMessage> GetMessageByIdAsync(int id)
        {
            return await _contactRepository.GetMessageByIdAsync(id);
        }

        public async Task<bool> MarkAsReadAsync(int id)
        {
            var message = await _contactRepository.GetMessageByIdAsync(id);
            if (message == null) return false;

            message.IsRead = true;
            message.UpdatedAt = DateTime.UtcNow;
            await _contactRepository.UpdateMessageAsync(message);
            return true;
        }

        public async Task<bool> DeleteMessageAsync(int id)
        {
            var message = await _contactRepository.GetMessageByIdAsync(id);
            if (message == null) return false;

            await _contactRepository.DeleteMessageAsync(message);
            return true;
        }
    }
}
