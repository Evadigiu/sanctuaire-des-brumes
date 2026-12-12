/* qrcode-generator 1.4.4 (MIT, Kazuhiko Arase) */
//---------------------------------------------------------------------
//
// QR Code Generator for JavaScript
//
// Copyright (c) 2009 Kazuhiko Arase
//
// URL: http://www.d-project.com/
//
// Licensed under the MIT license:
//  http://www.opensource.org/licenses/mit-license.php
//
// The word 'QR Code' is registered trademark of
// DENSO WAVE INCORPORATED
//  http://www.denso-wave.com/qrcode/faqpatent-e.html
//
//---------------------------------------------------------------------

var qrcode = function() {

  //---------------------------------------------------------------------
  // qrcode
  //---------------------------------------------------------------------

  /**
   * qrcode
   * @param typeNumber 1 to 40
   * @param errorCorrectionLevel 'L','M','Q','H'
   */
  var qrcode = function(typeNumber, errorCorrectionLevel) {

    var PAD0 = 0xEC;
    var PAD1 = 0x11;

    var _typeNumber = typeNumber;
    var _errorCorrectionLevel = QRErrorCorrectionLevel[errorCorrectionLevel];
    var _modules = null;
    var _moduleCount = 0;
    var _dataCache = null;
    var _dataList = [];

    var _this = {};

    var makeImpl = function(test, maskPattern) {

      _moduleCount = _typeNumber * 4 + 17;
      _modules = function(moduleCount) {
        var modules = new Array(moduleCount);
        for (var row = 0; row < moduleCount; row += 1) {
          modules[row] = new Array(moduleCount);
          for (var col = 0; col < moduleCount; col += 1) {
            modules[row][col] = null;
          }
        }
        return modules;
      }(_moduleCount);

      setupPositionProbePattern(0, 0);
      setupPositionProbePattern(_moduleCount - 7, 0);
      setupPositionProbePattern(0, _moduleCount - 7);
      setupPositionAdjustPattern();
      setupTimingPattern();
      setupTypeInfo(test, maskPattern);

      if (_typeNumber >= 7) {
        setupTypeNumber(test);
      }

      if (_dataCache == null) {
        _dataCache = createData(_typeNumber, _errorCorrectionLevel, _dataList);
      }

      mapData(_dataCache, maskPattern);
    };

    var setupPositionProbePattern = function(row, col) {

      for (var r = -1; r <= 7; r += 1) {

        if (row + r <= -1 || _moduleCount <= row + r) continue;

        for (var c = -1; c <= 7; c += 1) {

          if (col + c <= -1 || _moduleCount <= col + c) continue;

          if ( (0 <= r && r <= 6 && (c == 0 || c == 6) )
              || (0 <= c && c <= 6 && (r == 0 || r == 6) )
              || (2 <= r && r <= 4 && 2 <= c && c <= 4) ) {
            _modules[row + r][col + c] = true;
          } else {
            _modules[row + r][col + c] = false;
          }
        }
      }
    };

    var getBestMaskPattern = function() {

      var minLostPoint = 0;
      var pattern = 0;

      for (var i = 0; i < 8; i += 1) {

        makeImpl(true, i);

        var lostPoint = QRUtil.getLostPoint(_this);

        if (i == 0 || minLostPoint > lostPoint) {
          minLostPoint = lostPoint;
          pattern = i;
        }
      }

      return pattern;
    };

    var setupTimingPattern = function() {

      for (var r = 8; r < _moduleCount - 8; r += 1) {
        if (_modules[r][6] != null) {
          continue;
        }
        _modules[r][6] = (r % 2 == 0);
      }

      for (var c = 8; c < _moduleCount - 8; c += 1) {
        if (_modules[6][c] != null) {
          continue;
        }
        _modules[6][c] = (c % 2 == 0);
      }
    };

    var setupPositionAdjustPattern = function() {

      var pos = QRUtil.getPatternPosition(_typeNumber);

      for (var i = 0; i < pos.length; i += 1) {

        for (var j = 0; j < pos.length; j += 1) {

          var row = pos[i];
          var col = pos[j];

          if (_modules[row][col] != null) {
            continue;
          }

          for (var r = -2; r <= 2; r += 1) {

            for (var c = -2; c <= 2; c += 1) {

              if (r == -2 || r == 2 || c == -2 || c == 2
                  || (r == 0 && c == 0) ) {
                _modules[row + r][col + c] = true;
              } else {
                _modules[row + r][col + c] = false;
              }
            }
          }
        }
      }
    };

    var setupTypeNumber = function(test) {

      var bits = QRUtil.getBCHTypeNumber(_typeNumber);

      for (var i = 0; i < 18; i += 1) {
        var mod = (!test && ( (bits >> i) & 1) == 1);
        _modules[Math.floor(i / 3)][i % 3 + _moduleCount - 8 - 3] = mod;
      }

      for (var i = 0; i < 18; i += 1) {
        var mod = (!test && ( (bits >> i) & 1) == 1);
        _modules[i % 3 + _moduleCount - 8 - 3][Math.floor(i / 3)] = mod;
      }
    };

    var setupTypeInfo = function(test, maskPattern) {

      var data = (_errorCorrectionLevel << 3) | maskPattern;
      var bits = QRUtil.getBCHTypeInfo(data);

      // vertical
      for (var i = 0; i < 15; i += 1) {

        var mod = (!test && ( (bits >> i) & 1) == 1);

        if (i < 6) {
          _modules[i][8] = mod;
        } else if (i < 8) {
          _modules[i + 1][8] = mod;
        } else {
          _modules[_moduleCount - 15 + i][8] = mod;
        }
      }

      // horizontal
      for (var i = 0; i < 15; i += 1) {

        var mod = (!test && ( (bits >> i) & 1) == 1);

        if (i < 8) {
          _modules[8][_moduleCount - i - 1] = mod;
        } else if (i < 9) {
          _modules[8][15 - i - 1 + 1] = mod;
        } else {
          _modules[8][15 - i - 1] = mod;
        }
      }

      // fixed module
      _modules[_moduleCount - 8][8] = (!test);
    };

    var mapData = function(data, maskPattern) {

      var inc = -1;
      var row = _moduleCount - 1;
      var bitIndex = 7;
      var byteIndex = 0;
      var maskFunc = QRUtil.getMaskFunction(maskPattern);

      for (var col = _moduleCount - 1; col > 0; col -= 2) {

        if (col == 6) col -= 1;

        while (true) {

          for (var c = 0; c < 2; c += 1) {

            if (_modules[row][col - c] == null) {

              var dark = false;

              if (byteIndex < data.length) {
                dark = ( ( (data[byteIndex] >>> bitIndex) & 1) == 1);
              }

              var mask = maskFunc(row, col - c);

              if (mask) {
                dark = !dark;
              }

              _modules[row][col - c] = dark;
              bitIndex -= 1;

              if (bitIndex == -1) {
                byteIndex += 1;
                bitIndex = 7;
              }
            }
          }

          row += inc;

          if (row < 0 || _moduleCount <= row) {
            row -= inc;
            inc = -inc;
            break;
          }
        }
      }
    };

    var createBytes = function(buffer, rsBlocks) {

      var offset = 0;

      var maxDcCount = 0;
      var maxEcCount = 0;

      var dcdata = new Array(rsBlocks.length);
      var ecdata = new Array(rsBlocks.length);

      for (var r = 0; r < rsBlocks.length; r += 1) {

        var dcCount = rsBlocks[r].dataCount;
        var ecCount = rsBlocks[r].totalCount - dcCount;

        maxDcCount = Math.max(maxDcCount, dcCount);
        maxEcCount = Math.max(maxEcCount, ecCount);

        dcdata[r] = new Array(dcCount);

        for (var i = 0; i < dcdata[r].length; i += 1) {
          dcdata[r][i] = 0xff & buffer.getBuffer()[i + offset];
        }
        offset += dcCount;

        var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
        var rawPoly = qrPolynomial(dcdata[r], rsPoly.getLength() - 1);

        var modPoly = rawPoly.mod(rsPoly);
        ecdata[r] = new Array(rsPoly.getLength() - 1);
        for (var i = 0; i < ecdata[r].length; i += 1) {
          var modIndex = i + modPoly.getLength() - ecdata[r].length;
          ecdata[r][i] = (modIndex >= 0)? modPoly.getAt(modIndex) : 0;
        }
      }

      var totalCodeCount = 0;
      for (var i = 0; i < rsBlocks.length; i += 1) {
        totalCodeCount += rsBlocks[i].totalCount;
      }

      var data = new Array(totalCodeCount);
      var index = 0;

      for (var i = 0; i < maxDcCount; i += 1) {
        for (var r = 0; r < rsBlocks.length; r += 1) {
          if (i < dcdata[r].length) {
            data[index] = dcdata[r][i];
            index += 1;
          }
        }
      }

      for (var i = 0; i < maxEcCount; i += 1) {
        for (var r = 0; r < rsBlocks.length; r += 1) {
          if (i < ecdata[r].length) {
            data[index] = ecdata[r][i];
            index += 1;
          }
        }
      }

      return data;
    };

    var createData = function(typeNumber, errorCorrectionLevel, dataList) {

      var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectionLevel);

      var buffer = qrBitBuffer();

      for (var i = 0; i < dataList.length; i += 1) {
        var data = dataList[i];
        buffer.put(data.getMode(), 4);
        buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
        data.write(buffer);
      }

      // calc num max data.
      var totalDataCount = 0;
      for (var i = 0; i < rsBlocks.length; i += 1) {
        totalDataCount += rsBlocks[i].dataCount;
      }

      if (buffer.getLengthInBits() > totalDataCount * 8) {
        throw 'code length overflow. ('
          + buffer.getLengthInBits()
          + '>'
          + totalDataCount * 8
          + ')';
      }

      // end code
      if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
        buffer.put(0, 4);
      }

      // padding
      while (buffer.getLengthInBits() % 8 != 0) {
        buffer.putBit(false);
      }

      // padding
      while (true) {

        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD0, 8);

        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD1, 8);
      }

      return createBytes(buffer, rsBlocks);
    };

    _this.addData = function(data, mode) {

      mode = mode || 'Byte';

      var newData = null;

      switch(mode) {
      case 'Numeric' :
        newData = qrNumber(data);
        break;
      case 'Alphanumeric' :
        newData = qrAlphaNum(data);
        break;
      case 'Byte' :
        newData = qr8BitByte(data);
        break;
      case 'Kanji' :
        newData = qrKanji(data);
        break;
      default :
        throw 'mode:' + mode;
      }

      _dataList.push(newData);
      _dataCache = null;
    };

    _this.isDark = function(row, col) {
      if (row < 0 || _moduleCount <= row || col < 0 || _moduleCount <= col) {
        throw row + ',' + col;
      }
      return _modules[row][col];
    };

    _this.getModuleCount = function() {
      return _moduleCount;
    };

    _this.make = function() {
      if (_typeNumber < 1) {
        var typeNumber = 1;

        for (; typeNumber < 40; typeNumber++) {
          var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, _errorCorrectionLevel);
          var buffer = qrBitBuffer();

          for (var i = 0; i < _dataList.length; i++) {
            var data = _dataList[i];
            buffer.put(data.getMode(), 4);
            buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
            data.write(buffer);
          }

          var totalDataCount = 0;
          for (var i = 0; i < rsBlocks.length; i++) {
            totalDataCount += rsBlocks[i].dataCount;
          }

          if (buffer.getLengthInBits() <= totalDataCount * 8) {
            break;
          }
        }

        _typeNumber = typeNumber;
      }

      makeImpl(false, getBestMaskPattern() );
    };

    _this.createTableTag = function(cellSize, margin) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var qrHtml = '';

      qrHtml += '<table style="';
      qrHtml += ' border-width: 0px; border-style: none;';
      qrHtml += ' border-collapse: collapse;';
      qrHtml += ' padding: 0px; margin: ' + margin + 'px;';
      qrHtml += '">';
      qrHtml += '<tbody>';

      for (var r = 0; r < _this.getModuleCount(); r += 1) {

        qrHtml += '<tr>';

        for (var c = 0; c < _this.getModuleCount(); c += 1) {
          qrHtml += '<td style="';
          qrHtml += ' border-width: 0px; border-style: none;';
          qrHtml += ' border-collapse: collapse;';
          qrHtml += ' padding: 0px; margin: 0px;';
          qrHtml += ' width: ' + cellSize + 'px;';
          qrHtml += ' height: ' + cellSize + 'px;';
          qrHtml += ' background-color: ';
          qrHtml += _this.isDark(r, c)? '#000000' : '#ffffff';
          qrHtml += ';';
          qrHtml += '"/>';
        }

        qrHtml += '</tr>';
      }

      qrHtml += '</tbody>';
      qrHtml += '</table>';

      return qrHtml;
    };

    _this.createSvgTag = function(cellSize, margin, alt, title) {

      var opts = {};
      if (typeof arguments[0] == 'object') {
        // Called by options.
        opts = arguments[0];
        // overwrite cellSize and margin.
        cellSize = opts.cellSize;
        margin = opts.margin;
        alt = opts.alt;
        title = opts.title;
      }

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      // Compose alt property surrogate
      alt = (typeof alt === 'string') ? {text: alt} : alt || {};
      alt.text = alt.text || null;
      alt.id = (alt.text) ? alt.id || 'qrcode-description' : null;

      // Compose title property surrogate
      title = (typeof title === 'string') ? {text: title} : title || {};
      title.text = title.text || null;
      title.id = (title.text) ? title.id || 'qrcode-title' : null;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var c, mc, r, mr, qrSvg='', rect;

      rect = 'l' + cellSize + ',0 0,' + cellSize +
        ' -' + cellSize + ',0 0,-' + cellSize + 'z ';

      qrSvg += '<svg version="1.1" xmlns="http://www.w3.org/2000/svg"';
      qrSvg += !opts.scalable ? ' width="' + size + 'px" height="' + size + 'px"' : '';
      qrSvg += ' viewBox="0 0 ' + size + ' ' + size + '" ';
      qrSvg += ' preserveAspectRatio="xMinYMin meet"';
      qrSvg += (title.text || alt.text) ? ' role="img" aria-labelledby="' +
          escapeXml([title.id, alt.id].join(' ').trim() ) + '"' : '';
      qrSvg += '>';
      qrSvg += (title.text) ? '<title id="' + escapeXml(title.id) + '">' +
          escapeXml(title.text) + '</title>' : '';
      qrSvg += (alt.text) ? '<description id="' + escapeXml(alt.id) + '">' +
          escapeXml(alt.text) + '</description>' : '';
      qrSvg += '<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>';
      qrSvg += '<path d="';

      for (r = 0; r < _this.getModuleCount(); r += 1) {
        mr = r * cellSize + margin;
        for (c = 0; c < _this.getModuleCount(); c += 1) {
          if (_this.isDark(r, c) ) {
            mc = c*cellSize+margin;
            qrSvg += 'M' + mc + ',' + mr + rect;
          }
        }
      }

      qrSvg += '" stroke="transparent" fill="black"/>';
      qrSvg += '</svg>';

      return qrSvg;
    };

    _this.createDataURL = function(cellSize, margin) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      return createDataURL(size, size, function(x, y) {
        if (min <= x && x < max && min <= y && y < max) {
          var c = Math.floor( (x - min) / cellSize);
          var r = Math.floor( (y - min) / cellSize);
          return _this.isDark(r, c)? 0 : 1;
        } else {
          return 1;
        }
      } );
    };

    _this.createImgTag = function(cellSize, margin, alt) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;

      var img = '';
      img += '<img';
      img += '\u0020src="';
      img += _this.createDataURL(cellSize, margin);
      img += '"';
      img += '\u0020width="';
      img += size;
      img += '"';
      img += '\u0020height="';
      img += size;
      img += '"';
      if (alt) {
        img += '\u0020alt="';
        img += escapeXml(alt);
        img += '"';
      }
      img += '/>';

      return img;
    };

    var escapeXml = function(s) {
      var escaped = '';
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charAt(i);
        switch(c) {
        case '<': escaped += '&lt;'; break;
        case '>': escaped += '&gt;'; break;
        case '&': escaped += '&amp;'; break;
        case '"': escaped += '&quot;'; break;
        default : escaped += c; break;
        }
      }
      return escaped;
    };

    var _createHalfASCII = function(margin) {
      var cellSize = 1;
      margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      var y, x, r1, r2, p;

      var blocks = {
        '██': '█',
        '█ ': '▀',
        ' █': '▄',
        '  ': ' '
      };

      var blocksLastLineNoMargin = {
        '██': '▀',
        '█ ': '▀',
        ' █': ' ',
        '  ': ' '
      };

      var ascii = '';
      for (y = 0; y < size; y += 2) {
        r1 = Math.floor((y - min) / cellSize);
        r2 = Math.floor((y + 1 - min) / cellSize);
        for (x = 0; x < size; x += 1) {
          p = '█';

          if (min <= x && x < max && min <= y && y < max && _this.isDark(r1, Math.floor((x - min) / cellSize))) {
            p = ' ';
          }

          if (min <= x && x < max && min <= y+1 && y+1 < max && _this.isDark(r2, Math.floor((x - min) / cellSize))) {
            p += ' ';
          }
          else {
            p += '█';
          }

          // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
          ascii += (margin < 1 && y+1 >= max) ? blocksLastLineNoMargin[p] : blocks[p];
        }

        ascii += '\n';
      }

      if (size % 2 && margin > 0) {
        return ascii.substring(0, ascii.length - size - 1) + Array(size+1).join('▀');
      }

      return ascii.substring(0, ascii.length-1);
    };

    _this.createASCII = function(cellSize, margin) {
      cellSize = cellSize || 1;

      if (cellSize < 2) {
        return _createHalfASCII(margin);
      }

      cellSize -= 1;
      margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      var y, x, r, p;

      var white = Array(cellSize+1).join('██');
      var black = Array(cellSize+1).join('  ');

      var ascii = '';
      var line = '';
      for (y = 0; y < size; y += 1) {
        r = Math.floor( (y - min) / cellSize);
        line = '';
        for (x = 0; x < size; x += 1) {
          p = 1;

          if (min <= x && x < max && min <= y && y < max && _this.isDark(r, Math.floor((x - min) / cellSize))) {
            p = 0;
          }

          // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
          line += p ? white : black;
        }

        for (r = 0; r < cellSize; r += 1) {
          ascii += line + '\n';
        }
      }

      return ascii.substring(0, ascii.length-1);
    };

    _this.renderTo2dContext = function(context, cellSize) {
      cellSize = cellSize || 2;
      var length = _this.getModuleCount();
      for (var row = 0; row < length; row++) {
        for (var col = 0; col < length; col++) {
          context.fillStyle = _this.isDark(row, col) ? 'black' : 'white';
          context.fillRect(row * cellSize, col * cellSize, cellSize, cellSize);
        }
      }
    }

    return _this;
  };

  //---------------------------------------------------------------------
  // qrcode.stringToBytes
  //---------------------------------------------------------------------

  qrcode.stringToBytesFuncs = {
    'default' : function(s) {
      var bytes = [];
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        bytes.push(c & 0xff);
      }
      return bytes;
    }
  };

  qrcode.stringToBytes = qrcode.stringToBytesFuncs['default'];

  //---------------------------------------------------------------------
  // qrcode.createStringToBytes
  //---------------------------------------------------------------------

  /**
   * @param unicodeData base64 string of byte array.
   * [16bit Unicode],[16bit Bytes], ...
   * @param numChars
   */
  qrcode.createStringToBytes = function(unicodeData, numChars) {

    // create conversion map.

    var unicodeMap = function() {

      var bin = base64DecodeInputStream(unicodeData);
      var read = function() {
        var b = bin.read();
        if (b == -1) throw 'eof';
        return b;
      };

      var count = 0;
      var unicodeMap = {};
      while (true) {
        var b0 = bin.read();
        if (b0 == -1) break;
        var b1 = read();
        var b2 = read();
        var b3 = read();
        var k = String.fromCharCode( (b0 << 8) | b1);
        var v = (b2 << 8) | b3;
        unicodeMap[k] = v;
        count += 1;
      }
      if (count != numChars) {
        throw count + ' != ' + numChars;
      }

      return unicodeMap;
    }();

    var unknownChar = '?'.charCodeAt(0);

    return function(s) {
      var bytes = [];
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        if (c < 128) {
          bytes.push(c);
        } else {
          var b = unicodeMap[s.charAt(i)];
          if (typeof b == 'number') {
            if ( (b & 0xff) == b) {
              // 1byte
              bytes.push(b);
            } else {
              // 2bytes
              bytes.push(b >>> 8);
              bytes.push(b & 0xff);
            }
          } else {
            bytes.push(unknownChar);
          }
        }
      }
      return bytes;
    };
  };

  //---------------------------------------------------------------------
  // QRMode
  //---------------------------------------------------------------------

  var QRMode = {
    MODE_NUMBER :    1 << 0,
    MODE_ALPHA_NUM : 1 << 1,
    MODE_8BIT_BYTE : 1 << 2,
    MODE_KANJI :     1 << 3
  };

  //---------------------------------------------------------------------
  // QRErrorCorrectionLevel
  //---------------------------------------------------------------------

  var QRErrorCorrectionLevel = {
    L : 1,
    M : 0,
    Q : 3,
    H : 2
  };

  //---------------------------------------------------------------------
  // QRMaskPattern
  //---------------------------------------------------------------------

  var QRMaskPattern = {
    PATTERN000 : 0,
    PATTERN001 : 1,
    PATTERN010 : 2,
    PATTERN011 : 3,
    PATTERN100 : 4,
    PATTERN101 : 5,
    PATTERN110 : 6,
    PATTERN111 : 7
  };

  //---------------------------------------------------------------------
  // QRUtil
  //---------------------------------------------------------------------

  var QRUtil = function() {

    var PATTERN_POSITION_TABLE = [
      [],
      [6, 18],
      [6, 22],
      [6, 26],
      [6, 30],
      [6, 34],
      [6, 22, 38],
      [6, 24, 42],
      [6, 26, 46],
      [6, 28, 50],
      [6, 30, 54],
      [6, 32, 58],
      [6, 34, 62],
      [6, 26, 46, 66],
      [6, 26, 48, 70],
      [6, 26, 50, 74],
      [6, 30, 54, 78],
      [6, 30, 56, 82],
      [6, 30, 58, 86],
      [6, 34, 62, 90],
      [6, 28, 50, 72, 94],
      [6, 26, 50, 74, 98],
      [6, 30, 54, 78, 102],
      [6, 28, 54, 80, 106],
      [6, 32, 58, 84, 110],
      [6, 30, 58, 86, 114],
      [6, 34, 62, 90, 118],
      [6, 26, 50, 74, 98, 122],
      [6, 30, 54, 78, 102, 126],
      [6, 26, 52, 78, 104, 130],
      [6, 30, 56, 82, 108, 134],
      [6, 34, 60, 86, 112, 138],
      [6, 30, 58, 86, 114, 142],
      [6, 34, 62, 90, 118, 146],
      [6, 30, 54, 78, 102, 126, 150],
      [6, 24, 50, 76, 102, 128, 154],
      [6, 28, 54, 80, 106, 132, 158],
      [6, 32, 58, 84, 110, 136, 162],
      [6, 26, 54, 82, 110, 138, 166],
      [6, 30, 58, 86, 114, 142, 170]
    ];
    var G15 = (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | (1 << 0);
    var G18 = (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | (1 << 0);
    var G15_MASK = (1 << 14) | (1 << 12) | (1 << 10) | (1 << 4) | (1 << 1);

    var _this = {};

    var getBCHDigit = function(data) {
      var digit = 0;
      while (data != 0) {
        digit += 1;
        data >>>= 1;
      }
      return digit;
    };

    _this.getBCHTypeInfo = function(data) {
      var d = data << 10;
      while (getBCHDigit(d) - getBCHDigit(G15) >= 0) {
        d ^= (G15 << (getBCHDigit(d) - getBCHDigit(G15) ) );
      }
      return ( (data << 10) | d) ^ G15_MASK;
    };

    _this.getBCHTypeNumber = function(data) {
      var d = data << 12;
      while (getBCHDigit(d) - getBCHDigit(G18) >= 0) {
        d ^= (G18 << (getBCHDigit(d) - getBCHDigit(G18) ) );
      }
      return (data << 12) | d;
    };

    _this.getPatternPosition = function(typeNumber) {
      return PATTERN_POSITION_TABLE[typeNumber - 1];
    };

    _this.getMaskFunction = function(maskPattern) {

      switch (maskPattern) {

      case QRMaskPattern.PATTERN000 :
        return function(i, j) { return (i + j) % 2 == 0; };
      case QRMaskPattern.PATTERN001 :
        return function(i, j) { return i % 2 == 0; };
      case QRMaskPattern.PATTERN010 :
        return function(i, j) { return j % 3 == 0; };
      case QRMaskPattern.PATTERN011 :
        return function(i, j) { return (i + j) % 3 == 0; };
      case QRMaskPattern.PATTERN100 :
        return function(i, j) { return (Math.floor(i / 2) + Math.floor(j / 3) ) % 2 == 0; };
      case QRMaskPattern.PATTERN101 :
        return function(i, j) { return (i * j) % 2 + (i * j) % 3 == 0; };
      case QRMaskPattern.PATTERN110 :
        return function(i, j) { return ( (i * j) % 2 + (i * j) % 3) % 2 == 0; };
      case QRMaskPattern.PATTERN111 :
        return function(i, j) { return ( (i * j) % 3 + (i + j) % 2) % 2 == 0; };

      default :
        throw 'bad maskPattern:' + maskPattern;
      }
    };

    _this.getErrorCorrectPolynomial = function(errorCorrectLength) {
      var a = qrPolynomial([1], 0);
      for (var i = 0; i < errorCorrectLength; i += 1) {
        a = a.multiply(qrPolynomial([1, QRMath.gexp(i)], 0) );
      }
      return a;
    };

    _this.getLengthInBits = function(mode, type) {

      if (1 <= type && type < 10) {

        // 1 - 9

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 10;
        case QRMode.MODE_ALPHA_NUM : return 9;
        case QRMode.MODE_8BIT_BYTE : return 8;
        case QRMode.MODE_KANJI     : return 8;
        default :
          throw 'mode:' + mode;
        }

      } else if (type < 27) {

        // 10 - 26

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 12;
        case QRMode.MODE_ALPHA_NUM : return 11;
        case QRMode.MODE_8BIT_BYTE : return 16;
        case QRMode.MODE_KANJI     : return 10;
        default :
          throw 'mode:' + mode;
        }

      } else if (type < 41) {

        // 27 - 40

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 14;
        case QRMode.MODE_ALPHA_NUM : return 13;
        case QRMode.MODE_8BIT_BYTE : return 16;
        case QRMode.MODE_KANJI     : return 12;
        default :
          throw 'mode:' + mode;
        }

      } else {
        throw 'type:' + type;
      }
    };

    _this.getLostPoint = function(qrcode) {

      var moduleCount = qrcode.getModuleCount();

      var lostPoint = 0;

      // LEVEL1

      for (var row = 0; row < moduleCount; row += 1) {
        for (var col = 0; col < moduleCount; col += 1) {

          var sameCount = 0;
          var dark = qrcode.isDark(row, col);

          for (var r = -1; r <= 1; r += 1) {

            if (row + r < 0 || moduleCount <= row + r) {
              continue;
            }

            for (var c = -1; c <= 1; c += 1) {

              if (col + c < 0 || moduleCount <= col + c) {
                continue;
              }

              if (r == 0 && c == 0) {
                continue;
              }

              if (dark == qrcode.isDark(row + r, col + c) ) {
                sameCount += 1;
              }
            }
          }

          if (sameCount > 5) {
            lostPoint += (3 + sameCount - 5);
          }
        }
      };

      // LEVEL2

      for (var row = 0; row < moduleCount - 1; row += 1) {
        for (var col = 0; col < moduleCount - 1; col += 1) {
          var count = 0;
          if (qrcode.isDark(row, col) ) count += 1;
          if (qrcode.isDark(row + 1, col) ) count += 1;
          if (qrcode.isDark(row, col + 1) ) count += 1;
          if (qrcode.isDark(row + 1, col + 1) ) count += 1;
          if (count == 0 || count == 4) {
            lostPoint += 3;
          }
        }
      }

      // LEVEL3

      for (var row = 0; row < moduleCount; row += 1) {
        for (var col = 0; col < moduleCount - 6; col += 1) {
          if (qrcode.isDark(row, col)
              && !qrcode.isDark(row, col + 1)
              &&  qrcode.isDark(row, col + 2)
              &&  qrcode.isDark(row, col + 3)
              &&  qrcode.isDark(row, col + 4)
              && !qrcode.isDark(row, col + 5)
              &&  qrcode.isDark(row, col + 6) ) {
            lostPoint += 40;
          }
        }
      }

      for (var col = 0; col < moduleCount; col += 1) {
        for (var row = 0; row < moduleCount - 6; row += 1) {
          if (qrcode.isDark(row, col)
              && !qrcode.isDark(row + 1, col)
              &&  qrcode.isDark(row + 2, col)
              &&  qrcode.isDark(row + 3, col)
              &&  qrcode.isDark(row + 4, col)
              && !qrcode.isDark(row + 5, col)
              &&  qrcode.isDark(row + 6, col) ) {
            lostPoint += 40;
          }
        }
      }

      // LEVEL4

      var darkCount = 0;

      for (var col = 0; col < moduleCount; col += 1) {
        for (var row = 0; row < moduleCount; row += 1) {
          if (qrcode.isDark(row, col) ) {
            darkCount += 1;
          }
        }
      }

      var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
      lostPoint += ratio * 10;

      return lostPoint;
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // QRMath
  //---------------------------------------------------------------------

  var QRMath = function() {

    var EXP_TABLE = new Array(256);
    var LOG_TABLE = new Array(256);

    // initialize tables
    for (var i = 0; i < 8; i += 1) {
      EXP_TABLE[i] = 1 << i;
    }
    for (var i = 8; i < 256; i += 1) {
      EXP_TABLE[i] = EXP_TABLE[i - 4]
        ^ EXP_TABLE[i - 5]
        ^ EXP_TABLE[i - 6]
        ^ EXP_TABLE[i - 8];
    }
    for (var i = 0; i < 255; i += 1) {
      LOG_TABLE[EXP_TABLE[i] ] = i;
    }

    var _this = {};

    _this.glog = function(n) {

      if (n < 1) {
        throw 'glog(' + n + ')';
      }

      return LOG_TABLE[n];
    };

    _this.gexp = function(n) {

      while (n < 0) {
        n += 255;
      }

      while (n >= 256) {
        n -= 255;
      }

      return EXP_TABLE[n];
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // qrPolynomial
  //---------------------------------------------------------------------

  function qrPolynomial(num, shift) {

    if (typeof num.length == 'undefined') {
      throw num.length + '/' + shift;
    }

    var _num = function() {
      var offset = 0;
      while (offset < num.length && num[offset] == 0) {
        offset += 1;
      }
      var _num = new Array(num.length - offset + shift);
      for (var i = 0; i < num.length - offset; i += 1) {
        _num[i] = num[i + offset];
      }
      return _num;
    }();

    var _this = {};

    _this.getAt = function(index) {
      return _num[index];
    };

    _this.getLength = function() {
      return _num.length;
    };

    _this.multiply = function(e) {

      var num = new Array(_this.getLength() + e.getLength() - 1);

      for (var i = 0; i < _this.getLength(); i += 1) {
        for (var j = 0; j < e.getLength(); j += 1) {
          num[i + j] ^= QRMath.gexp(QRMath.glog(_this.getAt(i) ) + QRMath.glog(e.getAt(j) ) );
        }
      }

      return qrPolynomial(num, 0);
    };

    _this.mod = function(e) {

      if (_this.getLength() - e.getLength() < 0) {
        return _this;
      }

      var ratio = QRMath.glog(_this.getAt(0) ) - QRMath.glog(e.getAt(0) );

      var num = new Array(_this.getLength() );
      for (var i = 0; i < _this.getLength(); i += 1) {
        num[i] = _this.getAt(i);
      }

      for (var i = 0; i < e.getLength(); i += 1) {
        num[i] ^= QRMath.gexp(QRMath.glog(e.getAt(i) ) + ratio);
      }

      // recursive call
      return qrPolynomial(num, 0).mod(e);
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // QRRSBlock
  //---------------------------------------------------------------------

  var QRRSBlock = function() {

    var RS_BLOCK_TABLE = [

      // L
      // M
      // Q
      // H

      // 1
      [1, 26, 19],
      [1, 26, 16],
      [1, 26, 13],
      [1, 26, 9],

      // 2
      [1, 44, 34],
      [1, 44, 28],
      [1, 44, 22],
      [1, 44, 16],

      // 3
      [1, 70, 55],
      [1, 70, 44],
      [2, 35, 17],
      [2, 35, 13],

      // 4
      [1, 100, 80],
      [2, 50, 32],
      [2, 50, 24],
      [4, 25, 9],

      // 5
      [1, 134, 108],
      [2, 67, 43],
      [2, 33, 15, 2, 34, 16],
      [2, 33, 11, 2, 34, 12],

      // 6
      [2, 86, 68],
      [4, 43, 27],
      [4, 43, 19],
      [4, 43, 15],

      // 7
      [2, 98, 78],
      [4, 49, 31],
      [2, 32, 14, 4, 33, 15],
      [4, 39, 13, 1, 40, 14],

      // 8
      [2, 121, 97],
      [2, 60, 38, 2, 61, 39],
      [4, 40, 18, 2, 41, 19],
      [4, 40, 14, 2, 41, 15],

      // 9
      [2, 146, 116],
      [3, 58, 36, 2, 59, 37],
      [4, 36, 16, 4, 37, 17],
      [4, 36, 12, 4, 37, 13],

      // 10
      [2, 86, 68, 2, 87, 69],
      [4, 69, 43, 1, 70, 44],
      [6, 43, 19, 2, 44, 20],
      [6, 43, 15, 2, 44, 16],

      // 11
      [4, 101, 81],
      [1, 80, 50, 4, 81, 51],
      [4, 50, 22, 4, 51, 23],
      [3, 36, 12, 8, 37, 13],

      // 12
      [2, 116, 92, 2, 117, 93],
      [6, 58, 36, 2, 59, 37],
      [4, 46, 20, 6, 47, 21],
      [7, 42, 14, 4, 43, 15],

      // 13
      [4, 133, 107],
      [8, 59, 37, 1, 60, 38],
      [8, 44, 20, 4, 45, 21],
      [12, 33, 11, 4, 34, 12],

      // 14
      [3, 145, 115, 1, 146, 116],
      [4, 64, 40, 5, 65, 41],
      [11, 36, 16, 5, 37, 17],
      [11, 36, 12, 5, 37, 13],

      // 15
      [5, 109, 87, 1, 110, 88],
      [5, 65, 41, 5, 66, 42],
      [5, 54, 24, 7, 55, 25],
      [11, 36, 12, 7, 37, 13],

      // 16
      [5, 122, 98, 1, 123, 99],
      [7, 73, 45, 3, 74, 46],
      [15, 43, 19, 2, 44, 20],
      [3, 45, 15, 13, 46, 16],

      // 17
      [1, 135, 107, 5, 136, 108],
      [10, 74, 46, 1, 75, 47],
      [1, 50, 22, 15, 51, 23],
      [2, 42, 14, 17, 43, 15],

      // 18
      [5, 150, 120, 1, 151, 121],
      [9, 69, 43, 4, 70, 44],
      [17, 50, 22, 1, 51, 23],
      [2, 42, 14, 19, 43, 15],

      // 19
      [3, 141, 113, 4, 142, 114],
      [3, 70, 44, 11, 71, 45],
      [17, 47, 21, 4, 48, 22],
      [9, 39, 13, 16, 40, 14],

      // 20
      [3, 135, 107, 5, 136, 108],
      [3, 67, 41, 13, 68, 42],
      [15, 54, 24, 5, 55, 25],
      [15, 43, 15, 10, 44, 16],

      // 21
      [4, 144, 116, 4, 145, 117],
      [17, 68, 42],
      [17, 50, 22, 6, 51, 23],
      [19, 46, 16, 6, 47, 17],

      // 22
      [2, 139, 111, 7, 140, 112],
      [17, 74, 46],
      [7, 54, 24, 16, 55, 25],
      [34, 37, 13],

      // 23
      [4, 151, 121, 5, 152, 122],
      [4, 75, 47, 14, 76, 48],
      [11, 54, 24, 14, 55, 25],
      [16, 45, 15, 14, 46, 16],

      // 24
      [6, 147, 117, 4, 148, 118],
      [6, 73, 45, 14, 74, 46],
      [11, 54, 24, 16, 55, 25],
      [30, 46, 16, 2, 47, 17],

      // 25
      [8, 132, 106, 4, 133, 107],
      [8, 75, 47, 13, 76, 48],
      [7, 54, 24, 22, 55, 25],
      [22, 45, 15, 13, 46, 16],

      // 26
      [10, 142, 114, 2, 143, 115],
      [19, 74, 46, 4, 75, 47],
      [28, 50, 22, 6, 51, 23],
      [33, 46, 16, 4, 47, 17],

      // 27
      [8, 152, 122, 4, 153, 123],
      [22, 73, 45, 3, 74, 46],
      [8, 53, 23, 26, 54, 24],
      [12, 45, 15, 28, 46, 16],

      // 28
      [3, 147, 117, 10, 148, 118],
      [3, 73, 45, 23, 74, 46],
      [4, 54, 24, 31, 55, 25],
      [11, 45, 15, 31, 46, 16],

      // 29
      [7, 146, 116, 7, 147, 117],
      [21, 73, 45, 7, 74, 46],
      [1, 53, 23, 37, 54, 24],
      [19, 45, 15, 26, 46, 16],

      // 30
      [5, 145, 115, 10, 146, 116],
      [19, 75, 47, 10, 76, 48],
      [15, 54, 24, 25, 55, 25],
      [23, 45, 15, 25, 46, 16],

      // 31
      [13, 145, 115, 3, 146, 116],
      [2, 74, 46, 29, 75, 47],
      [42, 54, 24, 1, 55, 25],
      [23, 45, 15, 28, 46, 16],

      // 32
      [17, 145, 115],
      [10, 74, 46, 23, 75, 47],
      [10, 54, 24, 35, 55, 25],
      [19, 45, 15, 35, 46, 16],

      // 33
      [17, 145, 115, 1, 146, 116],
      [14, 74, 46, 21, 75, 47],
      [29, 54, 24, 19, 55, 25],
      [11, 45, 15, 46, 46, 16],

      // 34
      [13, 145, 115, 6, 146, 116],
      [14, 74, 46, 23, 75, 47],
      [44, 54, 24, 7, 55, 25],
      [59, 46, 16, 1, 47, 17],

      // 35
      [12, 151, 121, 7, 152, 122],
      [12, 75, 47, 26, 76, 48],
      [39, 54, 24, 14, 55, 25],
      [22, 45, 15, 41, 46, 16],

      // 36
      [6, 151, 121, 14, 152, 122],
      [6, 75, 47, 34, 76, 48],
      [46, 54, 24, 10, 55, 25],
      [2, 45, 15, 64, 46, 16],

      // 37
      [17, 152, 122, 4, 153, 123],
      [29, 74, 46, 14, 75, 47],
      [49, 54, 24, 10, 55, 25],
      [24, 45, 15, 46, 46, 16],

      // 38
      [4, 152, 122, 18, 153, 123],
      [13, 74, 46, 32, 75, 47],
      [48, 54, 24, 14, 55, 25],
      [42, 45, 15, 32, 46, 16],

      // 39
      [20, 147, 117, 4, 148, 118],
      [40, 75, 47, 7, 76, 48],
      [43, 54, 24, 22, 55, 25],
      [10, 45, 15, 67, 46, 16],

      // 40
      [19, 148, 118, 6, 149, 119],
      [18, 75, 47, 31, 76, 48],
      [34, 54, 24, 34, 55, 25],
      [20, 45, 15, 61, 46, 16]
    ];

    var qrRSBlock = function(totalCount, dataCount) {
      var _this = {};
      _this.totalCount = totalCount;
      _this.dataCount = dataCount;
      return _this;
    };

    var _this = {};

    var getRsBlockTable = function(typeNumber, errorCorrectionLevel) {

      switch(errorCorrectionLevel) {
      case QRErrorCorrectionLevel.L :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
      case QRErrorCorrectionLevel.M :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
      case QRErrorCorrectionLevel.Q :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
      case QRErrorCorrectionLevel.H :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
      default :
        return undefined;
      }
    };

    _this.getRSBlocks = function(typeNumber, errorCorrectionLevel) {

      var rsBlock = getRsBlockTable(typeNumber, errorCorrectionLevel);

      if (typeof rsBlock == 'undefined') {
        throw 'bad rs block @ typeNumber:' + typeNumber +
            '/errorCorrectionLevel:' + errorCorrectionLevel;
      }

      var length = rsBlock.length / 3;

      var list = [];

      for (var i = 0; i < length; i += 1) {

        var count = rsBlock[i * 3 + 0];
        var totalCount = rsBlock[i * 3 + 1];
        var dataCount = rsBlock[i * 3 + 2];

        for (var j = 0; j < count; j += 1) {
          list.push(qrRSBlock(totalCount, dataCount) );
        }
      }

      return list;
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // qrBitBuffer
  //---------------------------------------------------------------------

  var qrBitBuffer = function() {

    var _buffer = [];
    var _length = 0;

    var _this = {};

    _this.getBuffer = function() {
      return _buffer;
    };

    _this.getAt = function(index) {
      var bufIndex = Math.floor(index / 8);
      return ( (_buffer[bufIndex] >>> (7 - index % 8) ) & 1) == 1;
    };

    _this.put = function(num, length) {
      for (var i = 0; i < length; i += 1) {
        _this.putBit( ( (num >>> (length - i - 1) ) & 1) == 1);
      }
    };

    _this.getLengthInBits = function() {
      return _length;
    };

    _this.putBit = function(bit) {

      var bufIndex = Math.floor(_length / 8);
      if (_buffer.length <= bufIndex) {
        _buffer.push(0);
      }

      if (bit) {
        _buffer[bufIndex] |= (0x80 >>> (_length % 8) );
      }

      _length += 1;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrNumber
  //---------------------------------------------------------------------

  var qrNumber = function(data) {

    var _mode = QRMode.MODE_NUMBER;
    var _data = data;

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _data.length;
    };

    _this.write = function(buffer) {

      var data = _data;

      var i = 0;

      while (i + 2 < data.length) {
        buffer.put(strToNum(data.substring(i, i + 3) ), 10);
        i += 3;
      }

      if (i < data.length) {
        if (data.length - i == 1) {
          buffer.put(strToNum(data.substring(i, i + 1) ), 4);
        } else if (data.length - i == 2) {
          buffer.put(strToNum(data.substring(i, i + 2) ), 7);
        }
      }
    };

    var strToNum = function(s) {
      var num = 0;
      for (var i = 0; i < s.length; i += 1) {
        num = num * 10 + chatToNum(s.charAt(i) );
      }
      return num;
    };

    var chatToNum = function(c) {
      if ('0' <= c && c <= '9') {
        return c.charCodeAt(0) - '0'.charCodeAt(0);
      }
      throw 'illegal char :' + c;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrAlphaNum
  //---------------------------------------------------------------------

  var qrAlphaNum = function(data) {

    var _mode = QRMode.MODE_ALPHA_NUM;
    var _data = data;

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _data.length;
    };

    _this.write = function(buffer) {

      var s = _data;

      var i = 0;

      while (i + 1 < s.length) {
        buffer.put(
          getCode(s.charAt(i) ) * 45 +
          getCode(s.charAt(i + 1) ), 11);
        i += 2;
      }

      if (i < s.length) {
        buffer.put(getCode(s.charAt(i) ), 6);
      }
    };

    var getCode = function(c) {

      if ('0' <= c && c <= '9') {
        return c.charCodeAt(0) - '0'.charCodeAt(0);
      } else if ('A' <= c && c <= 'Z') {
        return c.charCodeAt(0) - 'A'.charCodeAt(0) + 10;
      } else {
        switch (c) {
        case ' ' : return 36;
        case '$' : return 37;
        case '%' : return 38;
        case '*' : return 39;
        case '+' : return 40;
        case '-' : return 41;
        case '.' : return 42;
        case '/' : return 43;
        case ':' : return 44;
        default :
          throw 'illegal char :' + c;
        }
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qr8BitByte
  //---------------------------------------------------------------------

  var qr8BitByte = function(data) {

    var _mode = QRMode.MODE_8BIT_BYTE;
    var _data = data;
    var _bytes = qrcode.stringToBytes(data);

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _bytes.length;
    };

    _this.write = function(buffer) {
      for (var i = 0; i < _bytes.length; i += 1) {
        buffer.put(_bytes[i], 8);
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrKanji
  //---------------------------------------------------------------------

  var qrKanji = function(data) {

    var _mode = QRMode.MODE_KANJI;
    var _data = data;

    var stringToBytes = qrcode.stringToBytesFuncs['SJIS'];
    if (!stringToBytes) {
      throw 'sjis not supported.';
    }
    !function(c, code) {
      // self test for sjis support.
      var test = stringToBytes(c);
      if (test.length != 2 || ( (test[0] << 8) | test[1]) != code) {
        throw 'sjis not supported.';
      }
    }('\u53cb', 0x9746);

    var _bytes = stringToBytes(data);

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return ~~(_bytes.length / 2);
    };

    _this.write = function(buffer) {

      var data = _bytes;

      var i = 0;

      while (i + 1 < data.length) {

        var c = ( (0xff & data[i]) << 8) | (0xff & data[i + 1]);

        if (0x8140 <= c && c <= 0x9FFC) {
          c -= 0x8140;
        } else if (0xE040 <= c && c <= 0xEBBF) {
          c -= 0xC140;
        } else {
          throw 'illegal char at ' + (i + 1) + '/' + c;
        }

        c = ( (c >>> 8) & 0xff) * 0xC0 + (c & 0xff);

        buffer.put(c, 13);

        i += 2;
      }

      if (i < data.length) {
        throw 'illegal char at ' + (i + 1);
      }
    };

    return _this;
  };

  //=====================================================================
  // GIF Support etc.
  //

  //---------------------------------------------------------------------
  // byteArrayOutputStream
  //---------------------------------------------------------------------

  var byteArrayOutputStream = function() {

    var _bytes = [];

    var _this = {};

    _this.writeByte = function(b) {
      _bytes.push(b & 0xff);
    };

    _this.writeShort = function(i) {
      _this.writeByte(i);
      _this.writeByte(i >>> 8);
    };

    _this.writeBytes = function(b, off, len) {
      off = off || 0;
      len = len || b.length;
      for (var i = 0; i < len; i += 1) {
        _this.writeByte(b[i + off]);
      }
    };

    _this.writeString = function(s) {
      for (var i = 0; i < s.length; i += 1) {
        _this.writeByte(s.charCodeAt(i) );
      }
    };

    _this.toByteArray = function() {
      return _bytes;
    };

    _this.toString = function() {
      var s = '';
      s += '[';
      for (var i = 0; i < _bytes.length; i += 1) {
        if (i > 0) {
          s += ',';
        }
        s += _bytes[i];
      }
      s += ']';
      return s;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // base64EncodeOutputStream
  //---------------------------------------------------------------------

  var base64EncodeOutputStream = function() {

    var _buffer = 0;
    var _buflen = 0;
    var _length = 0;
    var _base64 = '';

    var _this = {};

    var writeEncoded = function(b) {
      _base64 += String.fromCharCode(encode(b & 0x3f) );
    };

    var encode = function(n) {
      if (n < 0) {
        // error.
      } else if (n < 26) {
        return 0x41 + n;
      } else if (n < 52) {
        return 0x61 + (n - 26);
      } else if (n < 62) {
        return 0x30 + (n - 52);
      } else if (n == 62) {
        return 0x2b;
      } else if (n == 63) {
        return 0x2f;
      }
      throw 'n:' + n;
    };

    _this.writeByte = function(n) {

      _buffer = (_buffer << 8) | (n & 0xff);
      _buflen += 8;
      _length += 1;

      while (_buflen >= 6) {
        writeEncoded(_buffer >>> (_buflen - 6) );
        _buflen -= 6;
      }
    };

    _this.flush = function() {

      if (_buflen > 0) {
        writeEncoded(_buffer << (6 - _buflen) );
        _buffer = 0;
        _buflen = 0;
      }

      if (_length % 3 != 0) {
        // padding
        var padlen = 3 - _length % 3;
        for (var i = 0; i < padlen; i += 1) {
          _base64 += '=';
        }
      }
    };

    _this.toString = function() {
      return _base64;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // base64DecodeInputStream
  //---------------------------------------------------------------------

  var base64DecodeInputStream = function(str) {

    var _str = str;
    var _pos = 0;
    var _buffer = 0;
    var _buflen = 0;

    var _this = {};

    _this.read = function() {

      while (_buflen < 8) {

        if (_pos >= _str.length) {
          if (_buflen == 0) {
            return -1;
          }
          throw 'unexpected end of file./' + _buflen;
        }

        var c = _str.charAt(_pos);
        _pos += 1;

        if (c == '=') {
          _buflen = 0;
          return -1;
        } else if (c.match(/^\s$/) ) {
          // ignore if whitespace.
          continue;
        }

        _buffer = (_buffer << 6) | decode(c.charCodeAt(0) );
        _buflen += 6;
      }

      var n = (_buffer >>> (_buflen - 8) ) & 0xff;
      _buflen -= 8;
      return n;
    };

    var decode = function(c) {
      if (0x41 <= c && c <= 0x5a) {
        return c - 0x41;
      } else if (0x61 <= c && c <= 0x7a) {
        return c - 0x61 + 26;
      } else if (0x30 <= c && c <= 0x39) {
        return c - 0x30 + 52;
      } else if (c == 0x2b) {
        return 62;
      } else if (c == 0x2f) {
        return 63;
      } else {
        throw 'c:' + c;
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // gifImage (B/W)
  //---------------------------------------------------------------------

  var gifImage = function(width, height) {

    var _width = width;
    var _height = height;
    var _data = new Array(width * height);

    var _this = {};

    _this.setPixel = function(x, y, pixel) {
      _data[y * _width + x] = pixel;
    };

    _this.write = function(out) {

      //---------------------------------
      // GIF Signature

      out.writeString('GIF87a');

      //---------------------------------
      // Screen Descriptor

      out.writeShort(_width);
      out.writeShort(_height);

      out.writeByte(0x80); // 2bit
      out.writeByte(0);
      out.writeByte(0);

      //---------------------------------
      // Global Color Map

      // black
      out.writeByte(0x00);
      out.writeByte(0x00);
      out.writeByte(0x00);

      // white
      out.writeByte(0xff);
      out.writeByte(0xff);
      out.writeByte(0xff);

      //---------------------------------
      // Image Descriptor

      out.writeString(',');
      out.writeShort(0);
      out.writeShort(0);
      out.writeShort(_width);
      out.writeShort(_height);
      out.writeByte(0);

      //---------------------------------
      // Local Color Map

      //---------------------------------
      // Raster Data

      var lzwMinCodeSize = 2;
      var raster = getLZWRaster(lzwMinCodeSize);

      out.writeByte(lzwMinCodeSize);

      var offset = 0;

      while (raster.length - offset > 255) {
        out.writeByte(255);
        out.writeBytes(raster, offset, 255);
        offset += 255;
      }

      out.writeByte(raster.length - offset);
      out.writeBytes(raster, offset, raster.length - offset);
      out.writeByte(0x00);

      //---------------------------------
      // GIF Terminator
      out.writeString(';');
    };

    var bitOutputStream = function(out) {

      var _out = out;
      var _bitLength = 0;
      var _bitBuffer = 0;

      var _this = {};

      _this.write = function(data, length) {

        if ( (data >>> length) != 0) {
          throw 'length over';
        }

        while (_bitLength + length >= 8) {
          _out.writeByte(0xff & ( (data << _bitLength) | _bitBuffer) );
          length -= (8 - _bitLength);
          data >>>= (8 - _bitLength);
          _bitBuffer = 0;
          _bitLength = 0;
        }

        _bitBuffer = (data << _bitLength) | _bitBuffer;
        _bitLength = _bitLength + length;
      };

      _this.flush = function() {
        if (_bitLength > 0) {
          _out.writeByte(_bitBuffer);
        }
      };

      return _this;
    };

    var getLZWRaster = function(lzwMinCodeSize) {

      var clearCode = 1 << lzwMinCodeSize;
      var endCode = (1 << lzwMinCodeSize) + 1;
      var bitLength = lzwMinCodeSize + 1;

      // Setup LZWTable
      var table = lzwTable();

      for (var i = 0; i < clearCode; i += 1) {
        table.add(String.fromCharCode(i) );
      }
      table.add(String.fromCharCode(clearCode) );
      table.add(String.fromCharCode(endCode) );

      var byteOut = byteArrayOutputStream();
      var bitOut = bitOutputStream(byteOut);

      // clear code
      bitOut.write(clearCode, bitLength);

      var dataIndex = 0;

      var s = String.fromCharCode(_data[dataIndex]);
      dataIndex += 1;

      while (dataIndex < _data.length) {

        var c = String.fromCharCode(_data[dataIndex]);
        dataIndex += 1;

        if (table.contains(s + c) ) {

          s = s + c;

        } else {

          bitOut.write(table.indexOf(s), bitLength);

          if (table.size() < 0xfff) {

            if (table.size() == (1 << bitLength) ) {
              bitLength += 1;
            }

            table.add(s + c);
          }

          s = c;
        }
      }

      bitOut.write(table.indexOf(s), bitLength);

      // end code
      bitOut.write(endCode, bitLength);

      bitOut.flush();

      return byteOut.toByteArray();
    };

    var lzwTable = function() {

      var _map = {};
      var _size = 0;

      var _this = {};

      _this.add = function(key) {
        if (_this.contains(key) ) {
          throw 'dup key:' + key;
        }
        _map[key] = _size;
        _size += 1;
      };

      _this.size = function() {
        return _size;
      };

      _this.indexOf = function(key) {
        return _map[key];
      };

      _this.contains = function(key) {
        return typeof _map[key] != 'undefined';
      };

      return _this;
    };

    return _this;
  };

  var createDataURL = function(width, height, getPixel) {
    var gif = gifImage(width, height);
    for (var y = 0; y < height; y += 1) {
      for (var x = 0; x < width; x += 1) {
        gif.setPixel(x, y, getPixel(x, y) );
      }
    }

    var b = byteArrayOutputStream();
    gif.write(b);

    var base64 = base64EncodeOutputStream();
    var bytes = b.toByteArray();
    for (var i = 0; i < bytes.length; i += 1) {
      base64.writeByte(bytes[i]);
    }
    base64.flush();

    return 'data:image/gif;base64,' + base64;
  };

  //---------------------------------------------------------------------
  // returns qrcode function.

  return qrcode;
}();

// multibyte support
!function() {

  qrcode.stringToBytesFuncs['UTF-8'] = function(s) {
    // http://stackoverflow.com/questions/18729405/how-to-convert-utf8-string-to-byte-array
    function toUTF8Array(str) {
      var utf8 = [];
      for (var i=0; i < str.length; i++) {
        var charcode = str.charCodeAt(i);
        if (charcode < 0x80) utf8.push(charcode);
        else if (charcode < 0x800) {
          utf8.push(0xc0 | (charcode >> 6),
              0x80 | (charcode & 0x3f));
        }
        else if (charcode < 0xd800 || charcode >= 0xe000) {
          utf8.push(0xe0 | (charcode >> 12),
              0x80 | ((charcode>>6) & 0x3f),
              0x80 | (charcode & 0x3f));
        }
        // surrogate pair
        else {
          i++;
          // UTF-16 encodes 0x10000-0x10FFFF by
          // subtracting 0x10000 and splitting the
          // 20 bits of 0x0-0xFFFFF into two halves
          charcode = 0x10000 + (((charcode & 0x3ff)<<10)
            | (str.charCodeAt(i) & 0x3ff));
          utf8.push(0xf0 | (charcode >>18),
              0x80 | ((charcode>>12) & 0x3f),
              0x80 | ((charcode>>6) & 0x3f),
              0x80 | (charcode & 0x3f));
        }
      }
      return utf8;
    }
    return toUTF8Array(s);
  };

}();

(function (factory) {
  if (typeof define === 'function' && define.amd) {
      define([], factory);
  } else if (typeof exports === 'object') {
      module.exports = factory();
  }
}(function () {
    return qrcode;
}));

window.IMG={logo:"data:image/png;base64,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",fond:"data:image/jpeg;base64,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boIIaK76KJIKpZrJzzywqQ5LygKaBCgiQDgqaLYqqL5KqoIaapY47DjyiIxQLQaIpZTy6wKJY46pY66oLYo6q6ooLIAR4Yb76qpZ6ITzBjoYZZ7rZLrpZ75Lq7KLIIIxxABrKIbIIKwwBIRCrr5JLaq6KpIIYJIMINIK5KbqqYqoZoZ64AopbrrbqZ65bJ4JpooIMMM8PoKYpJLaLrJJ45yLq4I77p6oopLq4d+8MMte886CooYJCJzzyh64K6YyL7LabLbtPv8A3/v/AP6141HPOrvjEmnisskhoBmFihrh2lw66/8A9/8A3/8Aww2tOIMsmgunqjlqoCFHrhpg8/4x/wCPfvOdfMPcPIobhBLrKjiqQTqZzDyZ5M8OdetcsP8AD/8Aw0733PKgvzqAHFkEEihppmki+i918/8A/wDP73//AA/+41vqgr5ovqPOJBEj1ssqv+7z34y97+w098z6x1+Eg7922rt71jnl35jgkx42/wDttcvcO8sff8stMg+f8s/s9/8Av7rXnG/LPTPr/jnT3vzDHr//ACxywf2/4z2266+yx1/1ceV5+/y025/4+928z044058w33yw+61+9w02x8OB0/31w3x5w+651w8/62/w18xyyx70wx6wOKKKPl/9zzz7+35//wA99fesM9uvv+vseO9PtUP3fQtcs88/c/vveuMNNcNPM89svv8AjbPf/rH7vf4chXnX/wC+9376546wy2/w9+71/wCNt/PuvM9ONWzCiGtesMv/APzf7HvenL7DbrX/AK6w8793b1Tb9eABALJ7w1+/7781ivvqrw5z3/360wyzwVc88eQAHMQVa64y992xxgsvvtj7v77x10071399967yx8y60zw87+05087jmsljsi6936/h78542x3w7w0130821/w7+1/x3ttir0q4379ooj22/wCMeU3MMMMPv+te8fc9ucsMK6I5osMdPYaaNsksM9nkvsMdec9dN889uPsstcbKKb//AD/S+6+bn3T3H3XD35XfDvLj7Xrrn3nL+GOa/H/mOyyWuLPfr3TvXXvHBz5zLDb73/6Pb+u+2DXyySeS6miyvnXpVvpZXzbjCySmv/iyraemOOzzK6umGOOqrjj/AGz8cee13tgjrigq3tz0utsto1mqilnpultlj62/9xWZ/wAJJJ46LO+LIab57qJPPIL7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"};
