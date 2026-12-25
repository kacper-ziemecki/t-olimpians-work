// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Wagi wierszy i kolumn nie zmieniaja sie przy permutacjach. Kotwica A to jedyny wiersz o wadze 11 (jedynki w kolumnie B i w 10 kolumnach C_i), kotwica B to jedyna kolumna o wadze 11 (jedynki w A i 10 wierszach R_j).
// 2. Blok R_j x C_i jest schodkowy ([i >= j]): waga R_j w bloku = 10 - j, waga C_i = i + 1, wiec odtwarzamy kolejnosc bitow.
// 3. Kolumny C_i zapisuja binarnie numer kazdego wiersza danych, wiersze R_j numer kazdej kolumny danych. Zostaje 989 x 989 = 978121 bitow na dane.
// 4. Napis: 18 bitow na n i grupy po 7 liter (26^7 < 2^33), czyli 33 bity na grupe. Dla n = 200000 to 942894 bitow, wiec sie miesci.
// 5. Dane XOR-ujemy z pseudolosowa maska (hash pozycji), wiec zaden wiersz ani kolumna danych nie ma przypadkiem wagi 11, nawet dla napisow typu yyyy...z.
#include<bits/stdc++.h>
#include<ext/pb_ds/tree_policy.hpp>
#include<ext/pb_ds/assoc_container.hpp>
using namespace std;
using namespace __gnu_pbds;
typedef tree<int, null_type, less<int>, rb_tree_tag, tree_order_statistics_node_update> pbds;
#define endl '\n'
#define pb push_back
void dbg_out(){cout << endl; }
template<typename Head, typename... Tail> void dbg_out(Head H, Tail... T){cout << ' ' << H; dbg_out(T...);}
#define dbg(...) cout << '(' << #__VA_ARGS__ << "):", dbg_out(__VA_ARGS__)

typedef long long ll;
typedef unsigned long long ull;

const int K = 1000, L = 10, D = K - 11;
int maskBit(ll idx){
    ull z = (ull)idx + 0x9E3779B97F4A7C15ULL;
    z = (z ^ (z >> 30)) * 0xBF58476D1CE4E5B9ULL;
    z = (z ^ (z >> 27)) * 0x94D049BB133111EBULL;
    return (z ^ (z >> 31)) & 1;
}

void encoder(int k){
    int n; string s;
    cin >> n >> s;
    vector<string> M(k, string(k, '0'));
    if(k != K){ for(auto &r : M) cout << r << endl; return; }
    vector<char> bits;
    for(int b = 0; b < 18; b++) bits.pb((n >> b) & 1);
    for(int g = 0; g < n; g += 7){
        ull v = 0;
        for(int t = 6; t >= 0; t--) v = v * 26 + (g + t < n ? s[g + t] - 'a' : 0);
        for(int b = 0; b < 33; b++) bits.pb((v >> b) & 1);
    }
    for(int c = 0; c <= L; c++) M[0][c] = '1';            // kotwica A
    for(int r = 0; r <= L; r++) M[r][0] = '1';            // kotwica B
    for(int j = 0; j < L; j++) for(int i = 0; i < L; i++) // blok schodkowy
        M[1 + j][1 + i] = (i >= j) ? '1' : '0';
    for(int t = 0; t < D; t++) for(int j = 0; j < L; j++){
        M[1 + j][11 + t] = '0' + ((t >> j) & 1);          // numery kolumn danych
        M[11 + t][1 + j] = '0' + ((t >> j) & 1);          // numery wierszy danych
    }
    for(int r = 0; r < D; r++) for(int c = 0; c < D; c++){
        ll idx = (ll)r * D + c;
        int b = idx < (ll)bits.size() ? bits[idx] : 0;
        M[11 + r][11 + c] = '0' + (b ^ maskBit(idx));
    }
    string out;
    for(auto &r : M){ out += r; out += '\n'; }
    cout << out;
}

void decoder(int k){
    vector<string> N(k);
    for(auto &r : N) cin >> r;
    if(k != K){ cout << "a" << endl; return; }
    vector<int> rw(k, 0), cw(k, 0);
    for(int r = 0; r < k; r++) for(int c = 0; c < k; c++) if(N[r][c] == '1'){ rw[r]++; cw[c]++; }
    int A = find(rw.begin(), rw.end(), L + 1) - rw.begin();
    int B = find(cw.begin(), cw.end(), L + 1) - cw.begin();
    vector<int> Cs, Rs;
    for(int c = 0; c < k; c++) if(c != B && N[A][c] == '1') Cs.pb(c);
    for(int r = 0; r < k; r++) if(r != A && N[r][B] == '1') Rs.pb(r);
    vector<int> Rbit(L), Cbit(L); // Rbit[j] = wiersz bitu j, Cbit[i] = kolumna bitu i
    for(int r : Rs){ int w = 0; for(int c : Cs) w += N[r][c] == '1'; Rbit[L - w] = r; }
    for(int c : Cs){ int w = 0; for(int r : Rs) w += N[r][c] == '1'; Cbit[w - 1] = c; }
    vector<char> isRs(k, 0), isCs(k, 0);
    for(int r : Rs) isRs[r] = 1;
    for(int c : Cs) isCs[c] = 1;
    vector<int> rowAt(D), colAt(D);
    for(int r = 0; r < k; r++) if(r != A && !isRs[r]){
        int t = 0;
        for(int i = 0; i < L; i++) t |= (N[r][Cbit[i]] - '0') << i;
        rowAt[t] = r;
    }
    for(int c = 0; c < k; c++) if(c != B && !isCs[c]){
        int t = 0;
        for(int j = 0; j < L; j++) t |= (N[Rbit[j]][c] - '0') << j;
        colAt[t] = c;
    }
    auto bitAt = [&](ll idx){ return (N[rowAt[idx / D]][colAt[idx % D]] - '0') ^ maskBit(idx); };
    int n = 0;
    for(int b = 0; b < 18; b++) n |= bitAt(b) << b;
    string s;
    ll p = 18;
    for(int g = 0; g < n; g += 7){
        ull v = 0;
        for(int b = 0; b < 33; b++) v |= (ull)bitAt(p++) << b;
        for(int t = 0; t < 7 && g + t < n; t++){ s += char('a' + v % 26); v /= 26; }
    }
    cout << s << endl;
}

void solve(){
    int k; string role;
    cin >> k >> role;
    if(role == "encoder") encoder(k);
    else decoder(k);
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
