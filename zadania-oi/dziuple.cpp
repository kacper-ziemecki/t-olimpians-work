// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Odcinki sie nie przecinaja tylko wtedy, gdy kazda skladowa jest gasienica: drzewem, w ktorym wierzcholki niebedace liscmi tworza sciezke (kregoslup). Gdy m >= n, jest cykl i wynik to 0.
// 2. Uklady jednej skladowej z krawedziami: pojedyncza krawedz 2, gwiazda 2 * (liczba lisci)!, dluzszy kregoslup 4 * iloczyn (liczba lisci przy wierzcholku kregoslupa)!. Czynnik 2 to wybor drzewa, drugi 2 to kierunek kregoslupa.
// 3. c skladowych z krawedziami mozna ustawic jedna nad druga na c! sposobow.
// 4. Samotne ptaszki nikomu nie przeszkadzaja. Gdy na drzewach siedzi juz t ptaszkow, nastepny ma t + 2 miejsca do wyboru.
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

const int N = 1e6 + 5;
int a[N], b[N], st[N], f[N], lis[N], kreg[N]; // lis - sasiedzi-liscie, kreg - sasiedzi z kregoslupa
int rdz[N], silnia[N];                        // rdz - liczba wierzcholkow kregoslupa w skladowej

int znajdz(int x){
    while(f[x] != x) x = f[x] = f[f[x]];
    return x;
}

void solve(){
    long long n, m, k;
    cin >> n >> m >> k;
    if(m >= n){
        cout << 0 << endl;
        return;
    }
    iota(f, f + n + 1, 0);
    for(int i = 0; i < m; i++){
        cin >> a[i] >> b[i];
        st[a[i]]++;
        st[b[i]]++;
        int x = znajdz(a[i]), y = znajdz(b[i]);
        if(x == y){ // cykl
            cout << 0 << endl;
            return;
        }
        f[x] = y;
    }
    for(int i = 0; i < m; i++){
        (st[b[i]] == 1 ? lis : kreg)[a[i]]++;
        (st[a[i]] == 1 ? lis : kreg)[b[i]]++;
    }
    silnia[0] = 1 % k;
    for(int i = 1; i <= n; i++) silnia[i] = (long long)silnia[i - 1] * i % k;
    long long wyn = 1 % k, skl = 0, siedzi = 0;
    for(int v = 1; v <= n; v++) if(st[v] > 1){
        if(kreg[v] > 2) wyn = 0; // kregoslup nie jest sciezka
        wyn = wyn * silnia[lis[v]] % k;
        rdz[znajdz(v)]++;
    }
    for(int v = 1; v <= n; v++){
        siedzi += st[v] > 0;
        if(st[v] && f[v] == v) skl++, wyn = wyn * (rdz[v] > 1 ? 4 : 2) % k;
    }
    wyn = wyn * silnia[skl] % k;
    for(; siedzi < n; siedzi++) wyn = wyn * (siedzi + 2) % k;
    cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
