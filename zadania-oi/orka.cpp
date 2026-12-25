// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Na koncu znikaja albo wszystkie wiersze (kazdy jako osobna skiba), albo wszystkie kolumny. Zalozmy, ze wiersze. Drugi przypadek to to samo po transpozycji.
// 2. Skib poziomych jest wtedy tyle, ile wierszy, wiec minimalizujemy liczbe pionowych.
// 3. Ustalamy limit skib z lewej i dzialamy zachlannie: wiersz z gory lub z dolu, gdy sie da, potem kolumna z lewej (w ramach limitu), a na koncu kolumna z prawej. Zabranie wiersza nigdy nie szkodzi, bo i tak trzeba go zaorac.
// 4. Sprawdzamy wszystkie limity, razem O((m + n)^2).
// 5. Sumy bierzemy z sum prefiksowych 2D. Moga przekroczyc 32 bity, ale suma jednej skiby sie miesci, wiec liczenie modulo 2^32 daje dobry wynik.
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

unsigned s[2001][2001];
int k, n, m; // n wierszy, m kolumn

// czy prostokat (a, b] x (c, d] jest do zaorania jedna skiba
bool ok(int a, int b, int c, int d){
    return s[b][d] - s[a][d] - s[b][c] + s[a][c] <= (unsigned)k;
}

int licz(){
    int naj = n + m + 1;
    for(int lim = 0; lim < m; lim++){
        int a = 0, b = n, c = 0, d = m, ile = 0; // niezaorane (a, b] x (c, d]
        while(a < b && c < d && ile < naj){
            ile++;
            if(ok(a, a + 1, c, d)) a++;
            else if(ok(b - 1, b, c, d)) b--;
            else if(c < lim && ok(a, b, c, c + 1)) c++;
            else if(ok(a, b, d - 1, d)) d--;
            else ile = naj; // szkapa padla
        }
        naj = min(naj, ile);
    }
    return naj;
}

void solve(){
    cin >> k >> m >> n;
    for(int i = 1; i <= n; i++)
        for(int j = 1; j <= m; j++){
            cin >> s[i][j];
            s[i][j] += s[i - 1][j] + s[i][j - 1] - s[i - 1][j - 1];
        }
    int wyn = licz();
    for(int i = 0; i <= 2000; i++) for(int j = 0; j < i; j++) swap(s[i][j], s[j][i]);
    swap(n, m);
    cout << min(wyn, licz()) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
