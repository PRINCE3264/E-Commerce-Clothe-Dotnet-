using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Pandit.Models;

namespace Pandit.Repository.Interfaces
{
    public interface IContactRepository
    {
        Task AddMessageAsync(ContactMessage message);
        Task<IEnumerable<ContactMessage>> GetAllMessagesAsync();
        Task<ContactMessage?> GetMessageByIdAsync(int id);
        Task UpdateMessageAsync(ContactMessage message);
        Task DeleteMessageAsync(ContactMessage message);
    }
}
