// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Niech a[i] to liczba poprawnych ciagow dlugosci i. Ciag zaczyna sie od j minusow (0 <= j <= m) i plusa, wiec a[i] = a[i-1] + ... + a[i-m-1]. Przyjmujemy a[0] = a[-1] = 1, zeby policzyc tez same minusy.
// 2. Numer zapisu to liczba ciagow krotszych plus liczba wczesniejszych ciagow tej samej dlugosci.
// 3. Idac po znakach pamietamy T - ile jest dokonczen od biezacego miejsca. Gdy zostaje potem r znakow, dokonczen z plusem jest a[r], a z minusem T - a[r].
// 4. Przy plusie dodajemy do numeru T - a[r]. W druga strone: gdy numer jest mniejszy od T - a[r], piszemy minus, a w przeciwnym razie plus i odejmujemy.
// 5. Liczby maja okolo 1000 bitow, wiec trzymamy je w systemie o podstawie 2^32.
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

const int W = 34, M = 1500;

struct Duza{
    unsigned c[W] = {};
    void operator+=(const Duza &b){
        unsigned long long p = 0;
        for(int i = 0; i < W; i++){
            p += (unsigned long long)c[i] + b.c[i];
            c[i] = p;
            p >>= 32;
        }
    }
    void operator-=(const Duza &b){
        long long p = 0;
        for(int i = 0; i < W; i++){
            p += (long long)c[i] - b.c[i];
            c[i] = p;
            p >>= 32;
        }
    }
    bool operator<(const Duza &b) const{
        for(int i = W - 1; i >= 0; i--) if(c[i] != b.c[i]) return c[i] < b.c[i];
        return 0;
    }
};

Duza a[2][M + 1]; // liczby ciagow dla obu ograniczen

void policz(Duza *a, int m){
    Duza s; // a[i-1] + ... + a[i-m-1], na poczatku a[0] + a[-1]
    a[0].c[0] = 1;
    s.c[0] = 2;
    for(int i = 1; i <= M; i++){
        a[i] = s;
        s += a[i];
        // z sumy wypada a[i-m-1], a[-1] = a[0]
        if(i - m - 1 >= -1) s -= a[max(0, i - m - 1)];
    }
}

Duza na_liczbe(const string &s, Duza *a){
    Duza x, T = a[s.size()];
    for(int i = 1; i < (int)s.size(); i++) x += a[i];
    for(int i = 0; i < (int)s.size(); i++){
        int r = s.size() - 1 - i;
        T -= a[r];
        if(s[i] == '+'){
            x += T;
            T = a[r];
        }
    }
    return x;
}

string na_zapis(Duza x, Duza *a){
    int d = 1;
    while(!(x < a[d])) x -= a[d++];
    Duza T = a[d];
    string s;
    for(int r = d - 1; r >= 0; r--){
        T -= a[r];
        if(x < T) s += '-';
        else{
            s += '+';
            x -= T;
            T = a[r];
        }
    }
    return s;
}

void solve(){
    int m1, m2, n;
    cin >> m1 >> m2 >> n;
    policz(a[0], m1);
    policz(a[1], m2);
    while(n--){
        string s;
        cin >> s;
        cout << na_zapis(na_liczbe(s, a[0]), a[1]) << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
