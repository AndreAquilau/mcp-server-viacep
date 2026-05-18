import { McpServer, StdioServerTransport } from '@modelcontextprotocol/server';
import { NodeStreamableHTTPServerTransport } from '@modelcontextprotocol/node';
import { z } from 'zod';
import axios from 'axios';
import http from 'http';

// Inicializa o servidor MCP
const server = new McpServer({
  name: 'mcp-server-viacep',
  version: '1.0.0',
});

// Registra a ferramenta get_address_info
server.registerTool(
  'get_address_info',
  {
    description: 'Consulta informações de um endereço brasileiro a partir do CEP',
    inputSchema: z.object({
      cep: z.string().describe('O CEP a ser consultado (ex: 01001000 ou 01001-000)'),
    }),
  },
  async ({ cep }) => {
    const cleanCep = cep.replace(/\D/g, '');
    
    if (cleanCep.length !== 8) {
      return {
        content: [{ type: 'text', text: 'CEP inválido. Deve conter 8 dígitos numéricos.' }],
        isError: true,
      };
    }

    try {
      const url = `https://viacep.com.br/ws/${cleanCep}/json/`;
      const response = await axios.get(url);
      
      if (response.data.erro) {
        return {
          content: [{ type: 'text', text: `CEP ${cep} não encontrado no ViaCEP.` }],
          isError: true,
        };
      }

      return {
        content: [{ 
          type: 'text', 
          text: JSON.stringify(response.data, null, 2) 
        }],
      };
    } catch (error) {
      return {
        content: [{ 
          type: 'text', 
          text: `Erro ao consultar o ViaCEP: ${error.message}` 
        }],
        isError: true,
      };
    }
  }
);

// Função principal para iniciar o servidor
async function main() {
  const port = process.env.PORT;

  if (port) {
    // Modo HTTP (StreP / SSE)
    const transport = new NodeStreamableHTTPServerTransport();
    
    const httpServer = http.createServer(async (req, res) => {
      // O transport gerencia as requisições HTTP e SSE
      await transport.handleRequest(req, res);
    });

    httpServer.listen(port, () => {
      console.error(`Servidor MCP ViaCEP rodando em HTTP na porta ${port}`);
    });

    // Conecta o servidor ao transporte
    await server.connect(transport);
  } else {
    // Modo Stdio (Padrão)
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error('Servidor MCP ViaCEP rodando em modo Stdio');
  }
}

main().catch((error) => {
  console.error('Erro fatal:', error);
  process.exit(1);
});
