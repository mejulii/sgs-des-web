const { podeExecutar } = require('../config/permissoes');

function mensagemDeErro(erro) {
    if (erro.erroDeNegocio) {
        return erro.message;
    }

    if (erro.name === 'SequelizeUniqueConstraintError' && String(erro.errors[0].message).includes('must be unique')) {
        return 'Já existe um registro com esse valor. Escolha outro.';
    }

    if (erro.errors && erro.errors.length > 0) {
        return erro.errors[0].message;
    }

    if (erro.name === 'SequelizeForeignKeyConstraintError') {
        return 'Não foi possível concluir: este registro está ligado a outros dados.';
    }

    console.error(erro);
    return 'Não foi possível concluir a operação. Verifique os dados e tente novamente.';
}

// Cria os handlers de listar, cadastrar, editar e excluir para um recurso
function criarCrudController(recurso) {

    async function renderizarLista(req, res, erro) {
        const registros = await recurso.model.findAll({
            include: recurso.incluir,
            order: recurso.ordem
        });

        const tipo = req.session.usuario.tipo;

        const linhas = registros.map(registro => ({
            id: registro.id,
            celulas: recurso.colunas.map(coluna => coluna.valor(registro))
        }));

        res.render('crud/listar', {
            titulo: recurso.plural,
            recurso,
            cabecalhos: recurso.colunas.map(coluna => coluna.rotulo),
            linhas,
            erro,
            podeCriar: podeExecutar(tipo, recurso.nome, 'criar'),
            podeEditar: podeExecutar(tipo, recurso.nome, 'editar'),
            podeExcluir: podeExecutar(tipo, recurso.nome, 'excluir')
        });
    }

    // Monta os campos do formulário já com os valores e as opções dos selects
    async function montarCampos(valores, editando) {
        const campos = [];

        for (const campo of recurso.campos) {
            const montado = {
                nome: campo.nome,
                rotulo: campo.rotulo,
                obrigatorio: campo.obrigatorio && !(campo.tipo === 'password' && editando),
                ajuda: editando ? campo.ajudaNaEdicao : null,
                ehSelect: campo.tipo === 'select',
                ehTextarea: campo.tipo === 'textarea',
                tipoInput: campo.tipo,
                valor: campo.tipo === 'password' ? '' : (valores[campo.nome] ?? '')
            };

            if (montado.ehSelect) {
                let opcoes = campo.opcoes;

                if (campo.relacao) {
                    const registros = await campo.relacao.model.findAll({
                        order: [[campo.relacao.campoTexto, 'ASC']]
                    });

                    opcoes = registros.map(registro => ({
                        valor: registro.id,
                        texto: registro[campo.relacao.campoTexto]
                    }));
                }

                montado.opcoes = opcoes.map(opcao => ({
                    valor: opcao.valor,
                    texto: opcao.texto,
                    selecionado: String(opcao.valor) === String(montado.valor)
                }));
            }

            campos.push(montado);
        }

        return campos;
    }

    async function renderizarFormulario(res, valores, registroId, erro) {
        const editando = Boolean(registroId);

        res.render('crud/formulario', {
            titulo: (editando ? 'Editar ' : 'Cadastrar ') + recurso.singular,
            recurso,
            editando,
            acaoDoFormulario: editando
                ? recurso.rota + '/' + registroId + '/editar'
                : recurso.rota,
            campos: await montarCampos(valores, editando),
            erro
        });
    }

    // Lê só os campos do recurso e troca texto vazio por null
    function lerDadosDoFormulario(body) {
        const dados = {};

        for (const campo of recurso.campos) {
            const valor = body[campo.nome];
            dados[campo.nome] = (valor === undefined || String(valor).trim() === '') ? null : String(valor).trim();
        }

        return dados;
    }

    return {

        async listar(req, res) {
            await renderizarLista(req, res, null);
        },

        async formularioNovo(req, res) {
            await renderizarFormulario(res, {}, null, null);
        },

        async criar(req, res) {
            let dados = lerDadosDoFormulario(req.body);

            try {
                if (recurso.tratarDados) {
                    dados = await recurso.tratarDados(dados, null, req);
                }

                await recurso.model.create(dados);

                res.redirect(recurso.rota);
            } catch (erro) {
                if (dados.senha) {
                    dados.senha = '';
                }

                await renderizarFormulario(res, dados, null, mensagemDeErro(erro));
            }
        },

        async formularioEdicao(req, res) {
            const registro = await recurso.model.findByPk(req.params.id);

            if (!registro) {
                return res.redirect(recurso.rota);
            }

            await renderizarFormulario(res, registro.toJSON(), registro.id, null);
        },

        async atualizar(req, res) {
            const registro = await recurso.model.findByPk(req.params.id);

            if (!registro) {
                return res.redirect(recurso.rota);
            }

            let dados = lerDadosDoFormulario(req.body);

            try {
                if (recurso.tratarDados) {
                    dados = await recurso.tratarDados(dados, registro, req);
                }

                await registro.update(dados);

                res.redirect(recurso.rota);
            } catch (erro) {
                await renderizarFormulario(res, dados, registro.id, mensagemDeErro(erro));
            }
        },

        async excluir(req, res) {
            const registro = await recurso.model.findByPk(req.params.id);

            if (!registro) {
                return res.redirect(recurso.rota);
            }

            try {
                if (recurso.validarExclusao) {
                    recurso.validarExclusao(registro, req);
                }

                await registro.destroy();

                res.redirect(recurso.rota);
            } catch (erro) {
                await renderizarLista(req, res, mensagemDeErro(erro));
            }
        }
    };
}

module.exports = criarCrudController;
