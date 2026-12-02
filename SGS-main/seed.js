// Cria os dados iniciais (usuários de teste, setores, categorias e fornecedores).
// Pode ser executado mais de uma vez sem duplicar registros: npm run seed
const bcrypt = require('bcryptjs');
const { sequelize, Usuario, Perfil, Setor, Categoria, Fornecedor } = require('./model');

async function popularBanco() {
    await sequelize.sync();

    const [setorTi] = await Setor.findOrCreate({ where: { nome: 'TI' }, defaults: { descricao: 'Tecnologia da Informação' } });
    await Setor.findOrCreate({ where: { nome: 'RH' }, defaults: { descricao: 'Recursos Humanos' } });
    await Setor.findOrCreate({ where: { nome: 'Financeiro' }, defaults: { descricao: 'Contas e orçamento' } });

    await Categoria.findOrCreate({ where: { nome: 'Material de escritório' }, defaults: { descricao: 'Papel, canetas, toners' } });
    await Categoria.findOrCreate({ where: { nome: 'Equipamento de TI' }, defaults: { descricao: 'Computadores e periféricos' } });
    await Categoria.findOrCreate({ where: { nome: 'Mobiliário' }, defaults: { descricao: 'Mesas, cadeiras e armários' } });

    await Fornecedor.findOrCreate({ where: { nome: 'Papelaria Central' }, defaults: { cnpj: '00.000.000/0001-00', email: 'contato@papelariacentral.com', telefone: '(81) 3000-0001' } });
    await Fornecedor.findOrCreate({ where: { nome: 'InfoTech Distribuidora' }, defaults: { cnpj: '11.111.111/0001-11', email: 'vendas@infotech.com', telefone: '(81) 3000-0002' } });

    const usuariosIniciais = [
        { nome: 'Administrador', email: 'admin@sgs.com', senha: 'admin123', tipo: 'administrador', cargo: 'Gestor' },
        { nome: 'Solicitante Teste', email: 'solicitante@sgs.com', senha: '123456', tipo: 'solicitante', cargo: 'Analista' }
    ];

    for (const dados of usuariosIniciais) {
        const [usuario] = await Usuario.findOrCreate({
            where: { email: dados.email },
            defaults: {
                nome: dados.nome,
                senha: await bcrypt.hash(dados.senha, 10),
                tipo: dados.tipo,
                setorId: setorTi.id
            }
        });

        await Perfil.findOrCreate({
            where: { usuarioId: usuario.id },
            defaults: { cargo: dados.cargo }
        });
    }

    console.log('Dados iniciais criados.');
    console.log('Administrador: admin@sgs.com / admin123');
    console.log('Solicitante:   solicitante@sgs.com / 123456');
}

popularBanco()
    .then(() => sequelize.close())
    .catch(erro => {
        console.error('Erro ao popular o banco:', erro.message);
        process.exit(1);
    });
