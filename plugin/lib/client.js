/* Client half: adds a Settings section that embeds the host-served control center. */
window.__ModuleLoader__.load({
  id: 'dsh-pm-paperwork-plugin',
  factory: function (require) {
    var module = { exports: {} };
    var exports = module.exports;
    var React = require('react');

    function isFileProtocol() {
      return typeof window !== 'undefined' && window.location && window.location.protocol === 'file:';
    }

    function ControlCenter() {
      if (isFileProtocol()) {
        return React.createElement(
          'div',
          { style: { padding: '24px', fontFamily: 'system-ui, sans-serif', lineHeight: 1.6 } },
          React.createElement('h2', null, 'PM Paperwork Control Center'),
          React.createElement('p', null, '当前 DSH 以 file:// 方式运行，嵌入页面不可用。请在 DSH Web 模式打开，或让 D 调用 pm_panel_url 获取控制台地址。')
        );
      }
      return React.createElement('iframe', {
        src: '/pm-paperwork/',
        title: 'PM Paperwork Control Center',
        style: {
          width: '100%',
          height: 'calc(100vh - 112px)',
          minHeight: '620px',
          border: '0',
          borderRadius: '12px',
          background: '#ffffff'
        }
      });
    }

    var inject = ['slots'];

    function apply(ctx) {
      ctx.slots.inject('settings.section', function () {
        return ctx.slots.register({
          name: 'settings.section',
          id: 'pm-paperwork',
          order: 90,
          label: function () { return 'PM Paperwork'; },
          inject: function () { return {}; }
        }, ControlCenter);
      });
    }

    exports.apply = apply;
    exports.inject = inject;
    return module.exports;
  }
});
