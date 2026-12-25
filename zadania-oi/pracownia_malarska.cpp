// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Numerujemy wiersze od dolu, kolumny od lewej. Otwor jest w (r, k) wtedy, gdy kazdy zapalony bit r jest tez zapalony w k.
// 2. Szukamy liczby par (r, k), dla ktorych (r, k) oraz (r + y, k + x) sa otworami i mieszcza sie w matrycy.
// 3. Liczymy bity od najmlodszego. Pamietamy tylko przeniesienia z dodawania x i y, czyli 4 stany.
// 4. Na koncu oba przeniesienia musza byc zerowe, inaczej wyszlismy poza matryce.
// 5. Wynik siega 3^100, wiec potrzebne sa duze liczby.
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

const int BAZA = 1e9;
typedef vector<int> big; // cyfry w systemie o podstawie 10^9, od najmlodszej

void dodaj(big &a, const big &b){
    int c = 0;
    for(int i = 0; i < (int)max(a.size(), b.size()) || c; i++){
        if(i == (int)a.size()) a.pb(0);
        int s = a[i] + c + (i < (int)b.size() ? b[i] : 0);
        a[i] = s % BAZA;
        c = s / BAZA;
    }
}

// n najmlodszych bitow liczby dziesietnej; za_duza = 1, gdy zostalo cos wiecej
vector<int> bity(string s, int n, bool &za_duza){
    vector<int> b(n);
    for(int i = 0; i < n; i++){
        int r = 0;
        for(char &c : s){ // dzielenie pisemne przez 2
            int d = r * 10 + c - '0';
            c = '0' + d / 2;
            r = d % 2;
        }
        b[i] = r;
    }
    for(char c : s) if(c != '0') za_duza = 1;
    return b;
}

void solve(){
    int n;
    string x, y;
    cin >> n >> x >> y;
    bool za_duza = 0;
    vector<int> bx = bity(x, n, za_duza), by = bity(y, n, za_duza);
    if(za_duza){ // matryce w ogole na siebie nie zachodza
        cout << 0 << endl;
        return;
    }
    big dp[2][2]; // dp[przeniesienie kolumny][przeniesienie wiersza]
    dp[0][0] = {1};
    for(int i = 0; i < n; i++){
        big nowe[2][2];
        for(int cx = 0; cx < 2; cx++) for(int cy = 0; cy < 2; cy++)
            for(int k = 0; k < 2; k++) for(int r = 0; r <= k; r++){ // bity dolnego otworu: r <= k
                int s = k + bx[i] + cx, t = r + by[i] + cy;
                if((t & 1) <= (s & 1)) dodaj(nowe[s / 2][t / 2], dp[cx][cy]);
            }
        for(int cx = 0; cx < 2; cx++) for(int cy = 0; cy < 2; cy++) dp[cx][cy] = nowe[cx][cy];
    }
    big &w = dp[0][0];
    if(w.empty()) w = {0};
    cout << w.back();
    for(int i = (int)w.size() - 2; i >= 0; i--) cout << setw(9) << setfill('0') << w[i];
    cout << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
