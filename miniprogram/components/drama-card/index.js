Component({
  properties: {
    drama: {
      type: Object,
      value: {}
    }
  },
  methods: {
    onTap() {
      const id = this.data.drama && this.data.drama._id;
      if (!id) return;
      wx.navigateTo({ url: '/pages/play/play?id=' + encodeURIComponent(id) });
    }
  }
});
