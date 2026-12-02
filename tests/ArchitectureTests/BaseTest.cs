using System.Reflection;
using HouseOfOrality;

namespace HouseOfOrality.ArchitectureTests;

public abstract class BaseTest
{
    protected static readonly Assembly WebApiAssembly = typeof(DependencyInjection).Assembly;
}
