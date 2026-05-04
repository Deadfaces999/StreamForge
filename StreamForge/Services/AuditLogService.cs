using Microsoft.EntityFrameworkCore;
using StreamForge.Data;

namespace StreamForge.Services;

internal sealed class AuditLogService(ApplicationDbContext db)
{
    public async Task LogAsync(
        string userId,
        string action,
        string? entityType = null,
        string? entityId = null,
        string? ipAddress = null,
        string? details = null,
        CancellationToken cancellationToken = default)
    {
        var entry = new AuditLog
        {
            UserId = userId,
            Action = action,
            EntityType = entityType,
            EntityId = entityId,
            Timestamp = DateTimeOffset.UtcNow,
            IpAddress = ipAddress,
            Details = details
        };
        db.AuditLogs.Add(entry);
        await db.SaveChangesAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<AuditLog>> GetLogsAsync(
        string? userId = null,
        DateTimeOffset? from = null,
        DateTimeOffset? to = null,
        string? action = null,
        CancellationToken cancellationToken = default)
    {
        IQueryable<AuditLog> query = db.AuditLogs.AsNoTracking();

        if (!string.IsNullOrEmpty(userId))
            query = query.Where(e => e.UserId == userId);

        if (from.HasValue)
            query = query.Where(e => e.Timestamp >= from.Value);

        if (to.HasValue)
            query = query.Where(e => e.Timestamp <= to.Value);

        if (!string.IsNullOrEmpty(action))
            query = query.Where(e => e.Action == action);

        return await query
            .OrderByDescending(e => e.Timestamp)
            .ToListAsync(cancellationToken);
    }
}
