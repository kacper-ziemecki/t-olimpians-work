// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Podzielność kontratakuje po raz kolejny (pod) - XIX OIJ, III etap

    Obserwacje:
    1. Liczby nie da się rozpakować, ale wystarczy jej reszta z dzielenia przez L.
       Fragment zapisu opisujemy parą (v, p): v = wartość mod L, p = 10^(długość) mod L.
       Sklejenie fragmentów: (v1, p1) + (v2, p2) = (v1 * p2 + v2, p1 * p2) - dopisanie
       fragmentu 2 za fragmentem 1 przesuwa fragment 1 o długość fragmentu 2.
    2. R[x] to fragment x sklejony ze sobą R razy. Sklejanie jest łączne, więc liczymy to
       szybkim potęgowaniem w O(log R) (R <= 1000).
    3. Zagnieżdżenia obsługujemy stosem: litera rzymska z '[' odkłada bieżący fragment
       i krotność, a ']' zdejmuje je i dokleja powtórzoną zawartość nawiasu.
    4. Ten sam kod działa dla L = 7 i L = 9 (dla 9 to po prostu suma cyfr).
    Złożoność: O(długość zapisu * log 1000).
*/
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

int L;

struct Frag{ int v, p; }; // obs. 1

Frag sklej(Frag a, Frag b){ return {(a.v * b.p + b.v) % L, a.p * b.p % L}; }

Frag powtorz(Frag a, int k){ // a sklejone k razy  (obs. 2)
    Frag res = {0, 1};
    while(k > 0){
        if(k & 1) res = sklej(res, a);
        a = sklej(a, a);
        k >>= 1;
    }
    return res;
}

int rzymska(char c){
    switch(c){
        case 'I': return 1;
        case 'V': return 5;
        case 'X': return 10;
        case 'L': return 50;
        case 'C': return 100;
        case 'D': return 500;
        default: return 1000; // 'M'
    }
}

void solve(){
    string s;
    cin >> s;
    vector<pair<Frag, int>> stos; // (fragment przed nawiasem, krotność)  (obs. 3)
    Frag cur = {0, 1};            // pusty fragment
    for(int i = 0; i < (int)s.size(); i++){
        char c = s[i];
        if(isdigit(c)) cur = sklej(cur, {(c - '0') % L, 10 % L});
        else if(c == ']'){
            auto [prev, k] = stos.back();
            stos.pop_back();
            cur = sklej(prev, powtorz(cur, k));
        }
        else{ // litera rzymska, a za nią '['
            stos.pb({cur, rzymska(c)});
            cur = {0, 1};
            i++;
        }
    }
    cout << (cur.v == 0 ? "TAK" : "NIE") << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    int q;
    cin >> q >> L;
    while(q--) solve();
}
