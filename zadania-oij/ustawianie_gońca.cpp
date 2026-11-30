// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Ustawianie gońca (gon) - XVII OIJ, III etap

    Obserwacje:
    1. Pole (x, y) leży na przekątnej a = x - y i antyprzekątnej b = x + y. Goniec na (x, y) atakuje
       wszystkie wyróżnione pola z tym samym a lub tym samym b, poza własnym polem.
    2. Para (a, b) wyznacza pole x = (a + b) / 2, y = (b - a) / 2 - całkowite <=> a i b mają tę samą
       parzystość. Wynik dla pary to cnt1[a] + cnt2[b] - 2 * [pole (a, b) jest wyróżnione]
       (wyróżnione pole gońca liczyłoby się na obu przekątnych, a nie jest atakowane).
    3. Dla danego a przeglądamy antyprzekątne tej samej parzystości malejąco po cnt2 i zatrzymujemy
       się na pierwszej, której przecięcie z a NIE jest wyróżnione - dalsze nie dadzą więcej.
       Po drodze (wyróżnione przecięcia) liczymy wariant z karą -2. Pominiętych par jest razem
       co najwyżej N (każda to wyróżnione pole), więc całość działa w O(N log N).
    4. Zawsze można też wziąć "pustą" przekątną albo antyprzekątną (bez wyróżnionych pól) -
       wybieramy takie poza zakresem danych, np. a = 3*10^8 + p, b = 5*10^8 + p (p - parzystość);
       współrzędne gońca nadal mieszczą się w [-10^9, 10^9].
    Złożoność: O(N log N).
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

typedef long long ll;

vector<pair<ll,ll>> pola; // wyróżnione pola jako (a, b), posortowane
ll najWynik = -1, najA, najB;

void kandydat(ll wynik, ll a, ll b){
    if(wynik > najWynik){
        najWynik = wynik;
        najA = a;
        najB = b;
    }
}

bool wyroznione(ll a, ll b){ return binary_search(pola.begin(), pola.end(), make_pair(a, b)); }

void solve(){
    int n;
    cin >> n;
    for(int i = 0; i < n; i++){
        ll x, y;
        cin >> x >> y;
        pola.pb({x - y, x + y});
    }
    sort(pola.begin(), pola.end());
    pola.erase(unique(pola.begin(), pola.end()), pola.end()); // na wszelki wypadek bez powtórzeń

    map<ll,int> cnt1, cnt2; // liczności przekątnych a i antyprzekątnych b
    for(auto [a, b] : pola){
        cnt1[a]++;
        cnt2[b]++;
    }

    for(int p = 0; p < 2; p++){ // parzystość a i b (obs. 2)
        ll pustaA = 300000000LL + p, pustaB = 500000000LL + p; // obs. 4
        vector<pair<int,ll>> antyp; // (cnt2, b) dla b o parzystości p, malejąco po cnt2
        for(auto [b, c] : cnt2) if(((b % 2) + 2) % 2 == p) antyp.pb({c, b});
        sort(antyp.rbegin(), antyp.rend());

        if(!antyp.empty()) kandydat(antyp[0].first, pustaA, antyp[0].second);
        for(auto [a, c] : cnt1){
            if(((a % 2) + 2) % 2 != p) continue;
            kandydat(c, a, pustaB);
            for(auto [cb, b] : antyp){ // obs. 3
                if(wyroznione(a, b)) kandydat(c + cb - 2, a, b);
                else{
                    kandydat(c + cb, a, b);
                    break;
                }
            }
        }
    }

    cout << najWynik << endl;
    cout << (najA + najB) / 2 << " " << (najB - najA) / 2 << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
