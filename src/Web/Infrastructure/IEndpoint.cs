using Microsoft.AspNetCore.Routing;

namespace Web.Infrastructure;

public interface IEndpoint
{
    void MapEndpoint(IEndpointRouteBuilder app);
}
