// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Ucieczka (ucieczka) - VIII OIG, zawody indywidualne, etap I

    Obserwacje:
    1. Pokrycie c(t) (liczba ochroniarzy na przerwie w momencie t) jest stałe na co najwyżej
       2N + 1 przedziałach - zdarzenia +1 w a i -1 w b + 1, posortowane.
    2. Dla ustalonego k maksymalny ciąg momentów z c >= k o długości L daje max(0, L - T + 1)
       początków ucieczki. Dla k = 0 to po prostu D - T + 1.
    3. Wszystkie maksymalne ciągi dla wszystkich k dostajemy stosem (jak największy prostokąt
       w histogramie): zdejmowany słupek H o łącznej szerokości W odpowiada ciągowi długości W
       dla k z przedziału (max(nowy, niższy sąsiad), H]. Dodajemy to tablicą różnicową po k.
    4. Liczby k-bezpiecznych ucieczek nie rosną z k, więc wypisujemy od k = 0 do pierwszego zera.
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

void solve(){
    int n;
    long long T, D;
    cin >> n >> T >> D;
    vector<pair<long long,int>> ev; // (moment, zmiana pokrycia)
    for(int i = 0; i < n; i++){
        long long a, b;
        cin >> a >> b;
        ev.pb({a, 1});
        ev.pb({b + 1, -1});
    }
    ev.pb({D + 1, 0});
    sort(ev.begin(), ev.end());
    vector<long long> diff(n + 2, 0);
    vector<pair<int,long long>> st; // stos słupków o rosnących wysokościach: (wysokość, szerokość)
    auto slupek = [&](int h, long long w){
        long long acc = 0;
        while(!st.empty() && st.back().first >= h){
            int H = st.back().first;
            acc += st.back().second;
            st.pop_back();
            int nizej = max(h, st.empty() ? 0 : st.back().first);
            // dla k z (nizej, H] maksymalny ciąg ma długość acc
            if(H > nizej && acc >= T){
                diff[nizej + 1] += acc - T + 1;
                diff[H + 1] -= acc - T + 1;
            }
        }
        st.pb({h, acc + w});
    };
    long long cur = 1;
    int pokrycie = 0;
    for(auto &[p, zm] : ev){
        if(p > cur){ slupek(pokrycie, p - cur); cur = p; }
        pokrycie += zm;
    }
    slupek(0, 0); // zdejmujemy wszystko
    cout << 0 << ' ' << D - T + 1 << endl;
    long long ile = 0;
    for(int k = 1; k <= n; k++){
        ile += diff[k];
        if(ile <= 0) break;
        cout << k << ' ' << ile << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
