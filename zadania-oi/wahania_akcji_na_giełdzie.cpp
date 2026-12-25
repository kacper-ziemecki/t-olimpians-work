// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Zysk z kupna i pozniejszej sprzedazy akcji = suma spojnego fragmentu jej wahan,
//    wiec dla kazdej spolki szukamy maksymalnej spojnej podsumy (algorytm Kadane).
// 2. Wystarczy pamietac dla kazdej obecnej spolki najlepsza sume konczaca sie dzisiaj.
// 3. Spolki identyfikuje pozycja w wierszu: po bankructwie (-99) usuwamy spolke z listy, a nowe dopisujemy na koniec.
// 4. Wejscie ma do 10^7 liczb, wiec czytamy je szybko znak po znaku.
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

char buf[1 << 16];

int znak(){ // szybkie czytanie jednego znaku
    static size_t p = 0, k = 0;
    if(p == k){
        k = fread(buf, 1, sizeof buf, stdin);
        p = 0;
        if(!k) return EOF;
    }
    return buf[p++];
}

void solve(){
    vector<int> akt, nast; // najlepsza suma konczaca sie dzisiaj dla kolejnych spolek
    int wyn = 0, c = 0;
    size_t i = 0; // numer spolki w aktualnym wierszu
    while(c != EOF){
        c = znak();
        if(c == '-' || isdigit(c)){
            bool minus = c == '-';
            int x = minus ? 0 : c - '0';
            while(isdigit(c = znak())) x = x * 10 + c - '0';
            if(minus) x = -x;
            int s = i < akt.size() ? akt[i] : 0; // nowa spolka zaczyna od 0
            i++;
            if(x != -99){
                s = max(0, s + x);
                wyn = max(wyn, s);
                nast.pb(s);
            }
        }
        if(c == '\n' && i > 0){ // koniec sesji
            swap(akt, nast);
            nast.clear();
            i = 0;
        }
    }
    cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
