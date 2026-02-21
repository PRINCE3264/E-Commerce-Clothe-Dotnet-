using Pandit.Models;
using Pandit.Models.DTOs;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Pandit.Services.Interfaces
{
    public interface IContactService
    {
        Task<bool> SubmitMessageAsync(ContactMessageDto dto);
        Task<IEnumerable<ContactMessage>> GetAllMessagesAsync();
        Task<ContactMessage> GetMessageByIdAsync(int id);
        Task<bool> MarkAsReadAsync(int id);
        Task<bool> DeleteMessageAsync(int id);
    }
}
