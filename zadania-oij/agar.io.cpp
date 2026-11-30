// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Agar.io (aga) - XVI OIJ, III etap

    Obserwacje:
    1. Bajtek jest największy <=> jego masa >= masy największej komórki X. Komórki X nie da się
       zjeść wcześniej (trzeba by mieć masę > X, czyli już być największym), więc celem jest
       po prostu osiągnięcie masy >= X.
    2. Zawsze opłaca się zjeść największą komórkę mniejszą od Bajtka. Jeśli optymalny plan je
       zamiast niej mniejszą komórkę c, a większą d zjada później - zamieniamy kolejność; jeśli
       d nie zjada wcale - zjadamy d zamiast c. Masa w każdej chwili nie maleje, więc dalsze
       ruchy pozostają możliwe, a liczba ruchów się nie zmienia.
    3. Sortujemy masy rosnąco. Komórki, które stają się jadalne, wrzucamy na stos w kolejności
       rosnącej - na szczycie stosu jest zawsze największa jadalna komórka.
    4. Pusty stos przy masie < X oznacza NIE. Masa przed zjedzeniem jest < X <= 10^18,
       a zjadana komórka jest mniejsza od masy, więc wszystko mieści się w long long.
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

void solve(){
    int n;
    cin >> n;
    vector<ll> t(n);
    for(auto &v : t) cin >> v;
    sort(t.begin(), t.end());

    ll mass = 2, target = t[n - 1]; // obs. 1
    vector<ll> st;                   // jadalne, jeszcze niezjedzone komórki (obs. 3)
    int p = 0, steps = 0;
    while(mass < target){
        while(p < n && t[p] < mass) st.pb(t[p++]);
        if(st.empty()){
            cout << "NIE" << endl;
            return;
        }
        mass += st.back(); // zjadamy największą jadalną komórkę (obs. 2)
        st.pop_back();
        steps++;
    }
    cout << steps << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
