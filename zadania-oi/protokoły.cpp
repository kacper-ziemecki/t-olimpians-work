// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Niech f[i] to liczba ciagow dlugosci i bez l rownych wartosci z rzedu. Ostatni blok rownych wartosci ma dlugosc j < l, a przed nim stoi ciag konczacy sie inna wartoscia.
// 2. Stad f[i] = (k-1) * (f[i-1] + ... + f[i-l+1]), a gdy caly ciag moze byc jednym blokiem (i < l), dochodzi jeszcze k.
// 3. Wynik to podloga z (n/m) * log2(f[m]), czyli podloga z log2(f[m]^(n/m)) - liczba bitow tej potegi minus 1.
// 4. Potega ma do 1000 cyfr, wiec potrzebne sa duze liczby. Trzymamy je w systemie o podstawie 2^32, wtedy liczbe bitow widac od razu.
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

typedef vector<unsigned> Duza;

void dodaj(Duza &a, const Duza &b){
    if(a.size() < b.size()) a.resize(b.size());
    unsigned long long p = 0;
    for(int i = 0; i < (int)a.size(); i++){
        p += (unsigned long long)a[i] + (i < (int)b.size() ? b[i] : 0);
        a[i] = p;
        p >>= 32;
    }
    if(p) a.pb(p);
}

Duza mnoz(const Duza &a, const Duza &b){
    Duza c(a.size() + b.size());
    for(int i = 0; i < (int)a.size(); i++){
        unsigned long long p = 0;
        for(int j = 0; j < (int)b.size() || p; j++){
            p += c[i + j] + (j < (int)b.size() ? (unsigned long long)a[i] * b[j] : 0);
            c[i + j] = p;
            p >>= 32;
        }
    }
    while(c.size() > 1 && !c.back()) c.pop_back();
    return c;
}

void solve(){
    unsigned k;
    int n, m, l;
    cin >> k >> n >> m >> l;
    vector<Duza> f(m + 1);
    for(int i = 1; i <= m; i++){
        Duza suma = {0};
        for(int j = 1; j < l && j < i; j++) dodaj(suma, f[i - j]);
        f[i] = mnoz(suma, {k - 1});
        if(i < l) dodaj(f[i], {k});
    }
    Duza x = {1};
    for(int i = 0; i < n / m; i++) x = mnoz(x, f[m]);
    cout << 32 * ((int)x.size() - 1) + 31 - __builtin_clz(x.back()) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
