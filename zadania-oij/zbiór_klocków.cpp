// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Zbiór klocków (zbi) - XVII OIJ, III etap

    Obserwacje:
    1. Warunek dla klocka K dotyczy tylko liczby wybranych klocków ściśle mniejszych od K,
       więc wszystkie kopie tej samej wartości mają ten sam warunek.
    2. Usunięcie dowolnego klocka z dobrego zbioru daje dobry zbiór (liczniki tylko maleją).
    3. Przetwarzamy wartości rosnąco i pamiętamy c = największą liczbę wybranych klocków o wartościach
       dotąd przetworzonych. Dla przyszłych wartości liczy się tylko c, a większe c nigdy nie szkodzi:
       zawsze możemy usunąć nadmiar (obs. 2).
    4. Wartość v występująca f razy: jeśli c <= v - 1, bierzemy wszystkie: c += f. W przeciwnym razie
       albo pomijamy v (c bez zmian), albo zostawiamy v - 1 wcześniejszych klocków i dokładamy f
       kopii v: c = max(c, v - 1 + f).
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
    vector<ll> a(n);
    for(auto &x : a) cin >> x;
    sort(a.begin(), a.end());

    ll c = 0; // najwięcej wybranych klocków spośród dotychczasowych wartości (obs. 3)
    for(int i = 0; i < n; ){
        int j = i;
        while(j < n && a[j] == a[i]) j++;
        ll v = a[i], f = j - i; // wartość v występuje f razy
        if(c <= v - 1) c += f;          // obs. 4
        else c = max(c, v - 1 + f);
        i = j;
    }
    cout << c << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
