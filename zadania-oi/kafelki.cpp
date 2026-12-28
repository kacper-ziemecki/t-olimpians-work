// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Niech f(n, p, q) to najwieksza liczba roznych kafli w pasie dlugosci n o okresach p <= q.
// 2. Usuwamy pierwsze p kafli. W reszcie warunek o okresie q zamienia sie w okres q - p, a okres p zostaje, wiec przechodzimy do f(n-p, p, q-p).
// 3. Usuniete kafle maja swoje kopie w reszcie, oprocz tych 2p - n (gdy to dodatnie), ktore nie maja z czym sie powtorzyc. Te dodajemy do wyniku.
// 4. Konczymy, gdy p = q (wynik p) albo gdy wiekszy okres przekracza n (wynik min(p, n)).
// 5. To algorytm Euklidesa, wiec dopoki q > 2p, mozna odejmowac od razu wielokrotnosci p * 2^j: wtedy n >= q > 2p i nic nie dochodzi do wyniku.
// 6. Liczby maja 500 cyfr, wiec trzymamy je w systemie o podstawie 2^32.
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

const int W = 54;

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
    void polowa(){
        for(int i = 0; i < W; i++) c[i] = c[i] >> 1 | (i + 1 < W ? c[i + 1] << 31 : 0);
    }
    void wczytaj(){
        string s;
        cin >> s;
        for(char z : s){
            unsigned long long p = z - '0';
            for(int i = 0; i < W; i++){
                p += 10ULL * c[i];
                c[i] = p;
                p >>= 32;
            }
        }
    }
    void wypisz(){
        string s;
        bool zero = 0;
        while(!zero){
            unsigned long long r = 0;
            zero = 1;
            for(int i = W - 1; i >= 0; i--){
                r = r << 32 | c[i];
                c[i] = r / 10;
                r %= 10;
                if(c[i]) zero = 0;
            }
            s += '0' + r;
        }
        reverse(s.begin(), s.end());
        cout << s << endl;
    }
};

Duza suma(Duza a, const Duza &b){
    a += b;
    return a;
}

void solve(){
    Duza n, p, q, wynik;
    n.wczytaj();
    p.wczytaj();
    q.wczytaj();
    while(1){
        if(q < p) swap(p, q);
        if(n < q || !(p < q)){
            wynik += min(p, n);
            break;
        }
        // odejmujemy p * 2^j, dopoki zostaje q > p
        Duza d = p;
        int j = 0;
        while(suma(suma(d, d), p) < q){
            d += d;
            j++;
        }
        for(; j >= 0; j--, d.polowa()) if(suma(d, p) < q){
            q -= d;
            n -= d;
        }
        // teraz p < q <= 2p: zwykly krok
        Duza x = suma(p, p);
        if(n < x){
            x -= n;
            wynik += x;
        }
        n -= p;
        q -= p;
    }
    wynik.wypisz();
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
